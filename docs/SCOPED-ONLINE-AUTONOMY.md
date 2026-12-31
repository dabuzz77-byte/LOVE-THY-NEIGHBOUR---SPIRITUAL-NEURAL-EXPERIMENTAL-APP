# Scoped online autonomy

An operator can create `data/online-autonomy.json` beside the desktop runtime with `{"head_url":"https://buzdyganofgod.freehosting.dev/"}` for the project homepage. The file is local and intentionally ignored by Git. Other installations must grant their own exact URL. `NEURAL_ONLINE_HEAD_URL` overrides the local file for the current process.

Both processing endpoints accept an `online_action` with `goal`, `operation` (`HEAD`), `target`, and attributed `evidence`. Four Way Review must pass the action checks. An unknown or conflicting grant stays null and the request is held. The executor refuses redirects and supports only the exact HTTPS URL.
