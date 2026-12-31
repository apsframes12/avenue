# The Avenue

A private, gated neighborhood where every app is a home. Tap a home to open the app.

- **Add an app for every device:** add a line to `js/homes.js` (or ask Jarvis). `soon: true` draws a reserved lot with a house going up.
- **Add an app on one device:** tap **Edit**, then a **For Sale** lot. Use **Copy changes** to send it to Jarvis so it lands on every device.
- **Subdivisions:** groups of homes (The Commons, Legacy Row, The Hideaway). The Commons is a court outside the main gate for tools made to share; Legacy Row is a downtown of office towers for work; The Hideaway has its own wall, checkpoint and gate inside the gate for personal ones. That is only a look: everything listed here is public. Add or rename them in Edit mode or in `js/homes.js`.
- **Lock:** the first visit on each device asks you to choose a passcode. Only a scrambled (salted PBKDF2) copy is kept, on that device. It keeps the screen closed to anyone picking up your device; the list of links itself lives in this public repo, and each app keeps its own sign-in.

- **Living sky:** the sky, sun and light follow the time you open it (sunrise, bright afternoon, sunset, night). Weather comes from Open-Meteo for where you are (Prosper, TX until you allow location); location stays on the device. The land follows the season, and snow shows when it's snowing.
- **Hometown land:** around the wall are real places from Prosper, TX (the grain silos and downtown on Broadway, the Dallas North Tollway, Gates of Prosper, Frontier Park, the Windsong Ranch Lagoon, ranch land) and Vernon Hills, IL (Century Park with Big Bear and Little Bear Lakes, Cuneo Mansion & Gardens, White Deer Run Golf Course and Lake Charles), with the Dallas skyline on the horizon. It moves outward as the neighborhood grows (`js/landscape.js`). Zoom-out stops before the edge of the land.
- **Holidays:** decor by date from `js/holidays.js` (Christmas, then New Year's Dec 27 to Feb 28). Add a line to add one.
- **Preview a look:** add `?hour=18&wx=rain&season=winter&snow=1&decor=newyear` to the address.

No database, no accounts, no cost. Hosted on GitHub Pages.

- **Tablet mode with Jarvis:** `tablet/` is The Avenue on the Fire tablet with Jarvis beside it (chat, voice, Briefing, Music). Jarvis's brain runs at home on the Yoga (private repo `home-jarvis`); this page only holds the screen, and the server address is typed in on the tablet. Preview the layout with sample data at `tablet/?demo`.
