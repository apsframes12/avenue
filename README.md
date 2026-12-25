# The Avenue

A private, gated neighborhood where every app is a home. Tap a home to open the app.

- **Add an app for every device:** add a line to `js/homes.js` (or ask Jarvis).
- **Add an app on one device:** tap **Edit**, then a **For Sale** lot. Use **Copy changes** to send it to Jarvis so it lands on every device.
- **Subdivisions:** groups of homes (Legacy Row, The Hideaway). Add or rename them in Edit mode or in `js/homes.js`.
- **Lock:** the first visit on each device asks you to choose a passcode. Only a scrambled (salted PBKDF2) copy is kept, on that device. It keeps the screen closed to anyone picking up your device; the list of links itself lives in this public repo, and each app keeps its own sign-in.

No database, no accounts, no cost. Hosted on GitHub Pages.
