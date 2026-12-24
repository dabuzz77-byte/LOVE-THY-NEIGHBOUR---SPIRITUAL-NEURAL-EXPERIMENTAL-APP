"""Give the existing Python GUI runtime a distinct Neural App process name.

The executable is copied unchanged from the installed runtime. No service,
credential, permissions or Windows registration is modified.
"""
from pathlib import Path
import hashlib,shutil,sys,json

def copy_runtime_file(source,target):
    # Leave an already-running, unchanged launcher alone.
    if target.exists() and hashlib.sha256(source.read_bytes()).digest()==hashlib.sha256(target.read_bytes()).digest():
        return
    shutil.copy2(source,target)

def build(root=None,python_home=None):
    root=Path(root or Path(__file__).resolve().parents[1])
    python_home=Path(python_home or Path(sys.executable).parent)
    target=root/'launcher';target.mkdir(exist_ok=True)
    copy_runtime_file(python_home/'pythonw.exe',target/'NeuralApp.exe')
    version=f'{sys.version_info.major}{sys.version_info.minor}'
    for name in ('python3.dll',f'python{version}.dll','vcruntime140.dll','vcruntime140_1.dll','LICENSE.txt'):
        if (python_home/name).exists():copy_runtime_file(python_home/name,target/name)
    paths=[python_home/'Lib',python_home/'DLLs',python_home/'Lib/site-packages',root]
    config='\n'.join(map(str,paths))+'\nimport site\n'
    for name in (f'python{version}._pth','NeuralApp._pth'):
        p=target/name
        if not p.exists() or p.read_text(encoding='utf-8')!=config:p.write_text(config,encoding='utf-8')
    return target/'NeuralApp.exe'

if __name__=='__main__':print(json.dumps({'launcher':str(build())}))
