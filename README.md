# CampusTransit

A mobile campus shuttle tracker, timetable editor, driver console and transport office for multiple colleges.

[Try the static demo](https://shrijit13.github.io/CampusTransit/) · [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FShrijit13%2FCampusTransit&project-name=campustransit&repository-name=campustransit-app&products=%5B%7B%22type%22%3A%22integration%22%2C%22group%22%3A%22postgres%22%7D%5D&env=CAMPUS_SETUP_KEY&env-description=Use%20a%20random%20secret%20of%20at%20least%2032%20characters%20to%20authorize%20campus%20setup)

The public demo uses simulated shuttles and supports shareable timetable snapshots. Each snapshot is a copy. Send a fresh link after changes. Shared GPS, student passes and staff controls require the server build.

## Vercel setup

1. Use **Deploy with Vercel** above to create a copy, or import this repository's main branch to deploy updates from it. Use the repository root and the Other preset. The project runs Node 22, npm run build and serves public/ with the api/campus.js function.
2. Connect a separate Postgres database such as Neon to the production project with a pooled DATABASE_URL or POSTGRES_URL. Use a different database for previews. Grant this app access to its own schema including initial table creation. On the first request the API initializes tables in a transaction.
3. Generate a random setup secret with `openssl rand -hex 32`. Save it in a password manager and set CAMPUS_SETUP_KEY in Vercel. Keep this secret with the deployment owner. It can create workspaces and reset administrator access for every college on this deployment. Leave CT_LOCAL_DB unset. Redeploy after changing environment settings.
4. Check the installation with `curl -fsS -H 'Content-Type: application/json' -d '{"op":"health"}' https://YOUR-DEPLOYMENT/api/campus`. Expect `{"ready":true}`. If the response is false check the setup secret. For a database error check the connection and database permissions.
5. Open **Find your campus** and **Set up a shared campus**. Enter the setup secret, name and local time zone. Store the new administrator key securely. Only the administrator key for that one campus goes to its transport office. Never send the setup key to drivers or students.

## Office guide

- Use the account icon and **Transport office**. Schedule loops by service day, time window and total loop minutes. Add stops in travel order using `Name, latitude, longitude` on separate lines, or capture the device position when standing at a stop. Use the same name and coordinates for transfers. Mark step-free routes only after confirming access.
- Use **Invite riders** to distribute the campus link through official channels. Anyone with this link can see stops, public notices and active shuttle positions. The link conveys no staff privileges. Students can also enter the campus code via the campus selector.
- Create a separate route code for each concurrent vehicle and generate a key for the assigned driver. Replacing the driver key disables the old one. Editing or pausing a route stops its current trip. Resume service and start a new trip when ready. Update the notice when service changes.
- Issue passes with minimal ID references and validity periods. Deliver each private pass key individually. Search and revoke using **Manage passes**. The staff pass number is only an office reference. A student opens **My pass** on a personal device and enters the key. Each new boarding code replaces the previous one. A code lasts at most 60 seconds and can be accepted once. Staff must also compare the returned reference against college ID.
- Lock staff tools after use. The deployment owner can use **Reset administrator access** with the setup secret and campus code if an administrator key is lost.

## Drivers and students

Start a trip on a phone with location permission while parked. Use **Driver console**, the route key, and the next stop. Keep the browser visible. Location updates run about every 12 seconds, with rider refresh every 15 seconds. The next stop advances near the stop. Correct it or change capacity only while stationary. Use **End trip** after service. Interrupted GPS reports disappear from the rider feed after 90 seconds. An active trip prevents a second phone taking over the route until its reports expire.

Students can save routes, search stops, filter for step-free boarding, find their nearest stop and plan direct or one-transfer rides. Timetables use the campus time zone and same-day operating windows. The planner shows possible connections and excludes waiting. Check the days and schedules for both legs. Lines connect stops directly. Estimates assume equal time per segment. No scheduled position is presented as live GPS.

## Pilot checks and data handling

- Confirm both campus isolation and the actual phone location workflow against a staging college with no real student data. Review the institution's access, privacy, retention and support requirements before general launch. This version uses role-specific keys, without university SSO or an audit trail.
- The server stores hashed keys. The browser stores favorites, the chosen campus and an activated student pass key. Use **Forget access on this device** on a shared phone. Staff keys are memory-only. Clear the operator session when finished. Codes and database credentials do not belong in the repository or in rider links.
- The last GPS report is overwritten per route and cleared when a trip successfully ends. An abandoned report is hidden after 90 seconds but remains stored until cleared or replaced. Revoke obsolete passes to delete their records. Issue notices without personal data. Real maps request tiles from OpenStreetMap. Arrange appropriate maps, database capacity, request limits and load testing for expected traffic.
- For a pilot, use Vercel's firewall to rate-limit abusive POST traffic to /api/campus while allowing expected campus network traffic. Have a fallback timetable if mobile GPS or database access fails.

## Development

Run `npm install`, `npm run build` and `npm test` with Node 22. For the static demo run `python3 -m http.server 8000 --directory public`. For the full stack use `vercel dev` with private environment settings. The build checks JavaScript, assets and the server entry point. The static files require no bundler.

The Actions workflow uses a disposable PostgreSQL database and a dedicated test setup key. CT_LOCAL_DB=1 is for isolated development only. It disables database TLS locally and enables write tests. Never use it against a deployed database. Browser checks use Chromium at phone and desktop widths, including three independent office, driver and student sessions with simulated GPS.
