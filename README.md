# CampusTransit

A mobile-friendly campus shuttle tracker with a demo and separate college workspaces.

[Open the demo](https://shrijit13.github.io/CampusTransit/) · [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FShrijit13%2FCampusTransit&project-name=campustransit&repository-name=campustransit-app&products=%5B%7B%22type%22%3A%22integration%22%2C%22group%22%3A%22postgres%22%7D%5D)

## Launch on Vercel

1. Follow the deployment link, sign in and select the team that should own the deployment.
2. Choose Neon Postgres from the database options and connect it to the project. Confirm the project receives DATABASE_URL or POSTGRES_URL. Leave CT_LOCAL_DB unset. If the project is already deployed, redeploy after connecting storage.
3. Use the default Other framework and public output directory. No build command is required. The API creates its three tables on first use. Use a separate database for this app.
4. Open the deployment, select the campus menu and choose **Set up a shared campus**. Set the college name and time zone. Keep the administrator key in a password manager. There is no recovery by email. Share only the campus link or campus code with students.

## Share routes without a database

On the [public app](https://shrijit13.github.io/CampusTransit/) open the campus selector, choose **Create campus timetable**, add a route and save. **Share timetable** creates a read-only link containing the schedule, stops and notice. Keep personal information out of these links. Riders can find nearby stops and plan trips. Send a fresh link after edits. Reopen your draft from the same browser to make changes. The demo GPS is simulated. Shared GPS and verified passes require the server deployment above.

 Each college should distribute its own link via official channels. A workspace name does not certify affiliation.

## Operate a pilot

- Under the profile icon, open **Transport office**. Enter your administrator key if prompted. Add a loop with a short route code, operating hours, total loop minutes and ordered stops. Use one line per stop, such as `Library, 12.974, 79.160`. This is a sample coordinate. Survey your actual stops. Use exactly the same name and coordinates at transfers.
- Each route supports one active shuttle. Give simultaneous vehicles different route codes. Create a driver key for the assigned route and send it privately. Replacing the key invalidates the old one. Use the service notice for diversions and closures.
- On the driver's phone, open the campus link, choose **Driver console**, enter the route and key, select the next stop and start sharing while parked. Allow location access and keep the page visible. Stop sharing when the trip ends. The selected stop advances near a stop. Correct it while stationary if necessary.
- Riders can search by stop or route, star routes on their device, tap a stop or shuttle, see daily schedules and plan a ride with at most one transfer. Arrival times approximate equal travel times per segment and straight-line distance to the next stop. Headways assume one bus looping continuously. Lines connect stops directly.
- Issue passes from the office. Use a minimal student reference and keep a private record of each short code for revocation. Deliver the private pass key individually. Students activate it in **My pass**. Drivers use **Verify student pass** and compare the result against campus ID. Screenshots alone cannot establish identity. Forget access on shared devices.

## Validation

Run `npm install` and `npm test` on Node 22. For the API integration test, set DATABASE_URL to an isolated local PostgreSQL test database and CT_LOCAL_DB to 1. This creates test records. Never set that flag on the hosted app. For browser tests install Playwright and Chromium and run `node tests/browser.cjs`. For local demo use `python3 -m http.server 8000 --directory public`.

## Pilot limits

The app uses per-campus administrator keys, per-route driver keys and individual pass keys. It has no university SSO, institutional verification, password recovery or automatic billing. Private keys are stored as hashes on the server. Activated student keys persist in this browser. Anyone with a campus link can view active GPS reports. One location per route is overwritten and cleared on a successful end trip. Reports older than 90 seconds are excluded, though an abandoned report remains in the database until replaced or cleared. Map tiles for configured campuses come from OpenStreetMap and reveal the viewed region to its tile service.

Before a large deployment, review institutional privacy and retention requirements, configure access and request limits, choose a map provider appropriate for expected traffic, test mobile GPS reliability and load, and provide support for lost keys. Validate on two real devices before service. No actual routes or student records are included.
