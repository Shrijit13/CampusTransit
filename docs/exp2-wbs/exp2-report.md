# Experiment 2: Work breakdown structure and estimation

Date: 16 December 2026. CampusTransit, Scrum with initial prototyping. Individual submission. A–D identify roles used for estimation.

## Aim

Decompose the ten stories into work packages and estimate the effort and delivery date. The 100% rule requires each parent to cover exactly its children, without overlap. The four views regroup the same work using the product IDs. A to D represent responsibilities, and the two cities illustrate a possible distribution of work.

## Tools and procedure

Draw.io Desktop 32.8.8 rendered the editable trees. LibreOffice Calc 26.8.0.0.alpha0 recalculated the [workbook](estimation.xlsx). ProjectLibre Desktop 1.9.8 produced the single-resource schedule. Product IDs were checked against the dictionary and each of the four PDF exports.

[Product](product-wbs.pdf) · [Process](process-wbs.pdf) · [Geography](geographic-wbs.pdf) · [Roles](role-wbs.pdf)

## WBS views

### product

- Project planning: 1.1 Requirements, 1.2 UI prototyping, 1.3 Sprint planning and records

- Student module: 2.1 Login and dashboard, 2.2 Routes and stops, 2.3 Shuttle map and ETA

- Driver module: 3.1 Trip management, 3.2 GPS updates, 3.3 Location validation

- Bus pass module: 4.1 Digital bus pass, 4.2 Pass verification, 4.3 Pass management

- Administration and alerts: 5.1 Route and schedule control, 5.2 User roles and access, 5.3 Shuttle notifications

- Testing: 6.1 Functional testing, 6.2 Integration testing, 6.3 Security and GPS testing

- Deployment and documentation: 7.1 Database and hosting setup, 7.2 Deployment verification, 7.3 Final documentation

### process

- Management: 1.3 Sprint planning and records, 7.3 Final documentation

- Requirements: 1.1 Requirements

- Design: 1.2 UI prototyping

- Implementation: 7.1 Database and hosting setup, 5.2 User roles and access, 5.1 Route and schedule control, 2.1 Login and dashboard, 2.2 Routes and stops, 3.1 Trip management, 3.2 GPS updates, 3.3 Location validation, 2.3 Shuttle map and ETA, 4.3 Pass management, 4.1 Digital bus pass, 4.2 Pass verification, 5.3 Shuttle notifications

- Testing: 6.1 Functional testing, 6.2 Integration testing, 6.3 Security and GPS testing

- Deployment: 7.2 Deployment verification

### geographic

- Vellore team: 1.1 Requirements, 1.3 Sprint planning and records, 5.2 User roles and access, 3.1 Trip management, 3.2 GPS updates, 3.3 Location validation, 4.3 Pass management, 4.2 Pass verification, 6.1 Functional testing, 6.2 Integration testing, 6.3 Security and GPS testing, 7.3 Final documentation

- Chennai team: 1.2 UI prototyping, 7.1 Database and hosting setup, 5.1 Route and schedule control, 2.1 Login and dashboard, 2.2 Routes and stops, 2.3 Shuttle map and ETA, 4.1 Digital bus pass, 5.3 Shuttle notifications, 7.2 Deployment verification

### role

- Product owner / QA lead: 1.1 Requirements, 1.3 Sprint planning and records, 6.1 Functional testing, 6.2 Integration testing, 6.3 Security and GPS testing, 7.3 Final documentation

- Frontend developer / UI designer: 1.2 UI prototyping, 2.1 Login and dashboard, 2.2 Routes and stops, 2.3 Shuttle map and ETA, 4.1 Digital bus pass

- Backend developer / architect: 5.2 User roles and access, 3.1 Trip management, 3.2 GPS updates, 3.3 Location validation, 4.3 Pass management, 4.2 Pass verification

- Full-stack / DevOps developer: 7.1 Database and hosting setup, 5.1 Route and schedule control, 5.3 Shuttle notifications, 7.2 Deployment verification

## Dictionary

|ID|Description|Deliverable|Owner|Acceptance criterion|
|---|---|---|---|---|
|1.1|Requirements|Scope and requirements list|A|All 10 Experiment 1 stories mapped; scope reviewed.|
|1.2|UI prototyping|Student and staff mockups|B|Navigation and main screens reviewed.|
|1.3|Sprint planning and records|Backlog and sprint plan|A|Priorities, owners and review checkpoints recorded.|
|7.1|Database and hosting setup|Schema and development environment|D|Test database connects; sample data can be stored.|
|5.2|User roles and access|Role-based access service|C|Unauthorized student access to staff actions denied.|
|5.1|Route and schedule control|Route administration screens/API|D|Officer can create and update routes, stops and schedules.|
|2.1|Login and dashboard|Student login and dashboard|B|Valid user can sign in; invalid credentials rejected.|
|2.2|Routes and stops|Route and stop listing|B|Students can view configured routes and stops.|
|3.1|Trip management|Driver trip controls|C|Driver can start and end an assigned trip.|
|3.2|GPS updates|Location update service|C|Active trip receives timestamped GPS updates.|
|3.3|Location validation|Location validation rules|C|Invalid readings rejected; stale data flagged.|
|2.3|Shuttle map and ETA|Tracking map and ETA display|B|Map shows latest valid position and stale-data warning.|
|4.3|Pass management|Pass issuance and status service|C|Officer can issue, expire and revoke a pass.|
|4.1|Digital bus pass|Student pass screen|B|Student can display own pass and expiry status.|
|4.2|Pass verification|Pass verification service|C|Valid pass accepted; expired or revoked pass rejected.|
|5.3|Shuttle notifications|Approaching-shuttle alert|D|Test alert delivered for a selected stop.|
|6.1|Functional testing|Feature test results|A|All 10 stories have recorded pass/fail outcomes.|
|6.2|Integration testing|End-to-end test results|A|Trip, tracking and pass workflows work together.|
|6.3|Security and GPS testing|Security and GPS test report|A|Role restrictions, stale updates and invalid GPS tested.|
|7.2|Deployment verification|Deployed prototype and smoke test|D|Hosted system passes core workflow smoke tests.|
|7.3|Final documentation|User guide and final report|A|Setup steps, limitations and repository links recorded.|

## Estimation

Basic COCOMO, organic mode. For a familiar web application with flexible constraints, effort E = 2.4 × KLOC^1.05 and duration D = 2.5 × E^0.38. Average staffing is E/D. For 5 KLOC the estimates are 13.0056 person-months; 6.6269 months; 1.9625 average FTE. At INR 30,000/month: INR 390,167. PERT = (O+4M+P)/6. The standard deviation is (P−O)/6. GPS updates take (2 + 4×5 + 9)/6 = 5.17 working days. See [work packages](work-packages.csv).

## Parallel planning example (four hypothetical resources)

47.67 working days, 68 person-days. No owner overlap; critical path 1.1 -> 7.1 -> 5.2 -> 5.1 -> 3.1 -> 3.2 -> 3.3 -> R1 -> 2.3 -> 4.1 -> R2 -> 6.1 -> 6.2 -> 6.3 -> 7.2 -> 7.3 -> R3. Start 16 Dec 2026; Mon–Fri, 8 h/day, no holidays. Sprint reviews are zero-duration milestones.

## Consistency

All 21 work packages occur exactly once per view; original ten backlog stories are represented. [Issues](https://github.com/Shrijit13/CampusTransit/issues).

## ProjectLibre 1.9.8 — individual baseline

Open [CampusTransit-Solo.pod](CampusTransit-Solo.pod) for the assessed schedule. [Gantt export](ProjectLibre-Gantt.pdf) · [Histogram excerpt](histogram.png) · [Reopened task data](Solo-verification.csv) · [Import source](CampusTransit-Solo.xml).

One person performs all 21 work packages at 100% capacity for eight hours per weekday, with no holidays. The process view separates management into planning and closure. WBS codes identify the product packages. The original product grouping caused ProjectLibre to omit links during import. Ordering tasks by process and adding sequencing links avoids concurrent assignments. All 50 finish-to-start links and baseline dates were checked after reopening. The serial path is critical throughout. Total effort is 544 hours over 68 working days from 16 December 2026 through 19 March 2027. Reviews fall on 2 February, 25 February and 19 March. The four-role XML and charts are calculation references only.

## Result

The prototype requires 544 hours across 21 work packages. With one person the three reviews occur on 2 February, 25 February and 19 March 2027. The 47.67-day parallel comparison assumes different people can work simultaneously. The COCOMO estimate covers fuller engineering scope.

[Experiment 2 PR](https://github.com/Shrijit13/CampusTransit/pull/12) · Designated tag after review and integration: `exp2-final`.

## AI use

The request covered WBS construction, estimation, scheduling and verification. ChatGPT drafted the models, ran the tools and prepared the exports. The estimates were retained. Diagram links were rerouted to keep labels legible. The schedule was reordered because the first import lost dependencies, and tasks were sequenced for one person.
