# Experiment 1: Analysis and identification of suitable process models

Date: 9 December 2026

## 1. Project title, team members and roles
CampusTransit — Campus Shuttle Tracking and Bus Pass System (Project 7). Individual submission by Shrijit13. Product ownership, design, quality control and repository administration are responsibilities of the same student. Registration numbers omitted from public repository for privacy.

## 2. Project description
CampusTransit helps students locate campus shuttles, view routes and arrival estimates, and use digital bus passes. Drivers share trip and GPS updates; transport officers manage routes and verify passes; administrators manage access. A GPS device or driver smartphone is the external location source. Live location is the principal design challenge.

## 3. Project characteristics
| Factor | Rating | Reason |
|---|---:|---|
| Requirement clarity | 4 | Core tracking and pass functions known |
| Expected change | 4 | Feedback can alter routes and UI |
| Technical risk | 4 | GPS accuracy, connectivity and stale updates |
| Early delivery | 5 | Basic tracking can be released first |
| User feedback | 5 | Students are accessible for feedback, subject to confirmation |
| Documentation | 3 | Lab requires consistent UML and records |

## 4. Models considered
Waterfall: sequential phases. Incremental: planned feature releases. Spiral: risk-driven iterations. Prototyping: early mockups to clarify requirements. Scrum: short iterations with feedback.

## 5. Weighted decision matrix
| Criterion | Weight | Waterfall | Incremental | Spiral | Prototyping | Scrum |
|---|---:|---:|---:|---:|---:|---:|
| Handles changing requirements | 25 | 1 | 3 | 4 | 4 | 5 |
| Early working release | 20 | 1 | 5 | 2 | 3 | 5 |
| Frequent user feedback | 20 | 1 | 3 | 3 | 5 | 5 |
| Risk control | 15 | 2 | 3 | 5 | 3 | 4 |
| Fits four-person team | 10 | 4 | 5 | 2 | 4 | 5 |
| Documentation | 10 | 5 | 4 | 4 | 2 | 3 |
| Weighted score | 100 | 1.85 | 3.70 | 3.35 | 3.65 | 4.65 |

Weighted score = sum(weight × rating)/100. Ratings and weights are proposals for team review. Scrum calculation: (25×5 + 20×5 + 20×5 + 15×4 + 10×5 + 10×3)/100 = 4.65.

## 6. Selected model and justification
Scrum with initial prototyping. Frequent student feedback helps refine usability; early increments enable tracking before pass management; iterative testing addresses GPS and connectivity risks.

## 7. Tailoring
Each lab experiment is a sprint, as prescribed by the manual. Use sprint planning, short daily check-ins, review and retrospective; maintain product and sprint backlogs and increments. Use GitHub Projects or Taiga, Git, Calc/Excel, Modelio and draw.io. Experiments 2–10 produce WBS/Gantt, ERD/schema, DFD/data dictionary, state/activity, use-case/class, interaction, architecture, testing and UI artefacts respectively. Definition of done includes reviewed, consistent diagrams and updated documentation.

## 8. Risks and mitigation
Scope creep: prioritize backlog. GPS errors: test stale and inaccurate readings. Documentation drift: update models each sprint. Limited user access: use simulated GPS and seek consent for feedback.

## AI-use declaration
ChatGPT was asked to recommend a project/process model and prepare a draft report and backlog. The matrix records the proposed comparison. A single student covers the planned roles. Independent review and confirmation of the solo assessment procedure remain open.


## Repository and review
[Backlog](product-backlog.md) · [Decision matrix](exp1-decision-matrix.xlsx) · [Pull request #1](https://github.com/Shrijit13/CampusTransit/pull/1)

The expected tag is `exp1-final` after approved integration. The original four-person suitability criterion is a classroom planning assumption.