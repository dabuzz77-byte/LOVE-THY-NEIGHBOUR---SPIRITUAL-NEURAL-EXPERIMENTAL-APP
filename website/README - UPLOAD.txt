NEURAL APP — LESSONS & PRAYERS WEBSITE

UPLOAD
1. Extract Neural-Lessons-Website.zip.
2. Upload the CONTENTS of this folder to your hosting site's public web folder.
3. Open index.html through the hosted URL. No Python, Node, AI model or app backend is required.
4. Each of the 148 sidebar entries also has its own named .html page. Keep assets, JavaScript and JSON files alongside them.

VISITOR COUNTER
On PHP 7.4+ hosting, visitor-counter.php maintains a shared anonymous total. The host must allow PHP to write to counter-storage. Each browser is counted once while its first-party cookie remains present (up to one year); clearing cookies can count it again. No IP addresses or browser histories are stored. This is an approximate browser-visitor count, not a verified count of people.
On a static-only host (such as ordinary GitHub Pages), PHP cannot run. The page then explicitly shows 'Visits on this browser' from local storage. To use a shared counter there, configure your own HTTPS counter endpoint in website-config.js; it must return JSON {"visitors":123} and support POST. No external counter account has been created.

WHAT IS INCLUDED
All 148 entries from the app's lesson navigation, the original supplied lesson reader, bundled source texts, imagery, original animated diagrams, local reflective controls, prayers and hosted video/audio players.
The 147 guided lessons use the desktop reading sequence. Search with /, save lessons with the star and open Focus reading to give a lesson more space. The curriculum can export and import study progress. Keep exported personal notes private.
The Engines menu has separate public studies. A static host supports reading and diagrams. PHP is required for shared counters and interactive server features. Private desktop state, model files, chats and system controls are excluded from this release.
When updating a live installation, preserve any host-specific configuration and the contents of counter-storage and activity-storage.
Videos and external music play from their original providers when selected and require internet access. Provider embedding restrictions may apply.

LOCAL PREVIEW
Use a static website preview server or your hosting provider's preview. Opening index.html directly as a file may block module and JSON loading in your browser.

RIGHTS AND ATTRIBUTION
Original authored material retains its existing licensing. Images, quotations, music and source editions retain their respective owners and credits. This export does not grant new redistribution rights to third-party material. Official Aughra reference imagery is credited in its lesson. Do not remove source attribution.
