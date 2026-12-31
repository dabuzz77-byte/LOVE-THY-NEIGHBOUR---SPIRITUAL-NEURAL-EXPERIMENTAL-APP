"""Low-cost aggregate telemetry; detailed census stays local and on demand."""
import ipaddress
import json
import os
import subprocess
import platform
import threading
import time

SUMMARY_INTERVAL = 60
DETAIL_INTERVAL = 60


class SystemFractal:
    def __init__(self, runtime, bus, start=True):
        self.runtime = runtime
        self.bus = bus
        self.lock = threading.RLock()
        self.detail_lock = threading.Lock()
        self.stop = threading.Event()
        self.sequence = 0
        self.detail_at = float('-inf')
        self.state = {'status': 'waiting', 'processes': [], 'connections': [],
                      'detail_errors': [], 'interval_seconds': SUMMARY_INTERVAL}
        self.thread = None
        self.detail_worker = None
        if start:
            self.thread = threading.Thread(target=self.loop, daemon=True, name='system-fractal')
            self.thread.start()

    def sample(self):
        errors = []
        metrics = {}
        try:
            import psutil
            memory = psutil.virtual_memory()
            metrics = {'cpu_percent': psutil.cpu_percent(interval=None), 'memory_percent': memory.percent,
                       'memory_bytes': memory.total, 'logical_cpus': psutil.cpu_count(),
                       'boot_time': psutil.boot_time()}
        except (ImportError, OSError) as error:
            errors.append('Aggregate counters unavailable: ' + type(error).__name__)
        with self.runtime.lock:
            receipts = {key: value.get('receipt') for key, value in self.runtime.latest.items()
                        if isinstance(value, dict)}
        with self.lock:
            self.sequence += 1
            sequence = self.sequence
            self.state.update(sequence=sequence, time=time.time(), status='measured' if metrics else 'unavailable',
                              kernel={'system': platform.system(), 'release': platform.release(),
                                      'version': platform.version(), 'machine': platform.machine()},
                              metrics=metrics, errors=errors, app_receipts=receipts)
        # Retain the shared telemetry route with one small aggregate frame.
        self.bus.publish({'origin': 'system-fractal', 'target': 'all', 'kind': 'input',
                          'payload': {'system_fractal_frame': sequence, 'metrics': metrics,
                                      'provenance': 'observed-system', 'stochastic': False}})
        return self.view()

    def refresh_details(self):
        with self.detail_lock:
            if time.monotonic() - self.detail_at < DETAIL_INTERVAL:
                return
            processes, connections, errors = [], [], []
            try:
                import psutil
                for process in psutil.process_iter(['pid', 'ppid', 'name', 'status', 'memory_info', 'num_threads']):
                    info = process.info
                    memory = info.get('memory_info')
                    processes.append({'pid': info['pid'], 'parent': info['ppid'], 'name': info.get('name'),
                                      'status': info.get('status'), 'memory_bytes': memory.rss if memory else None,
                                      'threads': info.get('num_threads')})
                try:
                    for connection in psutil.net_connections(kind='inet'):
                        remote = connection.raddr
                        address = remote.ip if remote else None
                        scope = ('listener / no remote' if not address else
                                 'private/local' if ipaddress.ip_address(address).is_private else 'public endpoint')
                        connections.append({'pid': connection.pid, 'state': connection.status, 'remote': address,
                                            'remote_port': remote.port if remote else None, 'scope': scope})
                except (psutil.Error, OSError, RuntimeError) as error:
                    errors.append('Connection information unavailable: ' + type(error).__name__)
            except ImportError:
                if os.name == 'nt':
                    try:
                        processes, connections = self.windows_details()
                    except (OSError, subprocess.SubprocessError, ValueError) as error:
                        errors.append('Windows census unavailable: ' + type(error).__name__)
                else:
                    errors.append('Install psutil for process and connection details.')
            except (OSError, RuntimeError) as error:
                errors.append('Process information unavailable: ' + type(error).__name__)
            with self.lock:
                self.state.update(processes=processes, connections=connections, detail_errors=errors,
                                  detail_time=time.time())
            self.detail_at = time.monotonic()

    @staticmethod
    def windows_details():
        script = '''
$p = @(Get-CimInstance Win32_Process | Select-Object @{n='pid';e={$_.ProcessId}},@{n='parent';e={$_.ParentProcessId}},@{n='name';e={$_.Name}},@{n='memory_bytes';e={[long]$_.WorkingSetSize}},@{n='threads';e={$_.ThreadCount}})
$c = @(Get-NetTCPConnection -ErrorAction SilentlyContinue | Select-Object @{n='pid';e={$_.OwningProcess}},@{n='state';e={[string]$_.State}},@{n='remote';e={$_.RemoteAddress}},@{n='remote_port';e={$_.RemotePort}})
@{processes=$p;connections=$c} | ConvertTo-Json -Depth 4 -Compress
'''
        result = subprocess.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', script],
                                capture_output=True, text=True, timeout=20, check=True,
                                creationflags=subprocess.CREATE_NO_WINDOW)
        data = json.loads(result.stdout)
        for connection in data['connections']:
            address = connection.get('remote')
            connection['scope'] = ('listener / no remote' if not address or address in ('0.0.0.0', '::')
                                   else 'private/local' if ipaddress.ip_address(address).is_private
                                   else 'public endpoint')
        return data['processes'], data['connections']

    def loop(self):
        while not self.stop.is_set():
            try:
                self.sample()
            except Exception as error:
                with self.lock:
                    self.state['errors'] = [type(error).__name__ + ': ' + str(error)[:180]]
            self.stop.wait(SUMMARY_INTERVAL)

    def request_details(self):
        with self.lock:
            if (self.stop.is_set() or time.monotonic() - self.detail_at < DETAIL_INTERVAL
                    or self.detail_worker and self.detail_worker.is_alive()):
                return
            self.state['detail_pending'] = True
            self.detail_worker = threading.Thread(target=self._collect_details, daemon=True,
                                                  name='system-fractal-details')
            self.detail_worker.start()

    def _collect_details(self):
        try:
            self.refresh_details()
        except Exception as error:
            with self.lock:
                self.detail_at = time.monotonic()
                self.state['detail_errors'] = [type(error).__name__ + ': ' + str(error)[:180]]
        finally:
            with self.lock:
                self.state['detail_pending'] = False

    def view(self, details=False):
        if details:
            self.request_details()
        with self.lock:
            return dict(self.state)

    def close(self):
        self.stop.set()
        if self.thread and self.thread is not threading.current_thread():
            self.thread.join(timeout=2)
