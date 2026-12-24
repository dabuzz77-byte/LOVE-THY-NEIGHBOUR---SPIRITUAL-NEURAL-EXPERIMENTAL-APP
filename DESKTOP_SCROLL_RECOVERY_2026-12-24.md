# Desktop service and scroll recovery

The saved state and instance lock were retained. A direct nonblocking lock probe
showed that the earlier owner had exited and the lock was available. The old
`desktop-error.log` and error dialog referred to the previous failed launch.

The app was opened through Windows Explorer with its normal data directory.
The service restored its saved state and the UI reported **Shared runtime connected**.

## Distinct native launcher

Desktop control misattributed windows hosted by the generic `pythonw.exe` to
the registered Python/IDLE application. The generated `launcher/NeuralApp.exe`
uses an unchanged copy of the installed Python GUI executable, its required
runtime libraries, its license, and an explicit library search configuration.
It has a distinct process name and the app sets its own Windows shell identity.
No system permissions or credentials are changed.

`Start Neural App.cmd` and the LAN launcher build this launcher if needed and
prefer it when present. Generated runtime files are excluded from source control.
The source builder is `tools/build_desktop_launcher.py`.

The local shortcut **Open Neural App.lnk**, in the workspace folder, directly
opens the distinct native executable. A second window attaches to the existing
responding service and does not become another state-writing runtime.

## Verification in the actual native app window

Verified window: **Neural App · Integrated Neural Studio**, owned by
`outputs/Neural App/launcher/NeuralApp.exe` (window 8720800 during this session).
This was a native WebView2 window, not an ordinary browser-tab substitute.

- Scrolled the sidebar downward with the mouse wheel; visible lesson entries
  changed while the main page stayed in place.
- Opened **Matter and Antimatter · The Mirror and the Soul** through the sidebar.
- Scrolled the lesson downward with the mouse wheel and inspected its changed
  visible content and page scrollbar.
- Used the built-in engine selector to open **Connected Pipeline**. Its heading
  and engine controls loaded successfully.
- Scrolled the engine page with the mouse wheel.
- Scrolled the sidebar upward and downward while the engine was open; the
  engine page retained its position.
- Returned to the lesson through its sidebar button. Its diagram loaded.
- Scrolled the lesson downward and upward, then scrolled the sidebar again.
  Both areas remained independently usable after the round trip.

The pre-existing callout styling repair remains in place: only `body > aside`
gets the fixed sidebar layout, and lesson callouts remain in document flow.

Runtime status occasionally displayed **delayed · retrying** under background
load and subsequently returned to **Shared runtime connected**. This verification
covers scrolling and section navigation; it does not rate background latency.
