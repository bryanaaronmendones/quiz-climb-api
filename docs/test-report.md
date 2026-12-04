# CS 313 Test Report: Proving My API Works

> **Working draft.** Structured to follow the supplied 11-section template. It is not ready to export or submit: the template requires screenshots from your own runs, at least 25 individually recorded manual cases, additional coverage and live-test evidence, and a conclusion in your own words. Missing evidence is identified below rather than guessed.

## 1. Build information

| Item | Recorded value |
|---|---|
| Student | Bryan Aaron G. Mendones |
| Section | BSCS 3-2 |
| Group and game | Team4 - QuizClimb |
| GitHub username | `bryanaaronmendones` |
| Repository | [bryanaaronmendones/quiz-climb-api](https://github.com/bryanaaronmendones/quiz-climb-api) |
| Branch checked | `feature/question-bank` (local working tree) |
| Release/version | `v1.0.0` in `package.json`; no release tag verified |
| Commit checked by latest CI | Current question-bank changes are not yet in CI. The last recorded successful base check was commit `232973b` on `feature/auth`. |
| Live API | <https://quiz-climb-api-bryanaaronmendones.onrender.com/api/v1> |
| Test date | December 4, 2026 |
| Node version | Local: `v24.22.0` in the available shell; GitHub Actions: Node 22 |
| PostgreSQL version | GitHub Actions uses PostgreSQL 16. Local `psql --version` could not be captured because `psql` is not available in this shell. |

## 2. Test plan

### 2.1 Scope

The checks cover the account and question-set APIs, game sessions and player joins, gameplay and results, the Hub contract, the deployed API's health and game information, and the repository's automated CI check. The latest recorded Postman Runner summary shows 75 assertions passed, with zero failed assertions and zero runner errors. Load testing, penetration testing, and the SE2 frontend are outside the evidence collected for this report.

### 2.2 Tools and environments

| # | Tool | Version | Environment | Used for |
|---|---|---|---|---|
| 1 | Postman manual requests | Not recorded | Local API, `http://localhost:3001/api/v1` | Individual endpoint checks; 25-case log and screenshots still need to be added. |
| 2 | Postman Runner | Not recorded | Local API | Full collection run; screenshot summary records 75 assertions passed, 0 failed, 0 errors. |
| 3 | Newman | Not installed as a project dependency | Not run locally / no local terminal evidence | The template asks for a Newman run and terminal screenshot. |
| 4 | Jest | 30.5.2 | Local test setup | 30 tests across 7 suites; all passed in the run recorded for this draft. |
| 5 | Supertest | 7.3.2 | Jest test database, `<DB_NAME>_test` by default | HTTP requests through the Express app and isolated test database. |
| 6 | Jest coverage | Jest 30.5.2 | Local test database | 82.65% statements, 51.97% branches, 82.1% functions, 84.7% lines in the latest local coverage run. |
| 7 | Swagger UI | Served at `/api/v1/docs/` | Local and deployed API | CI verified the docs route; the required Authorize/Try it out comparison screenshots are still needed. |
| 8 | Browser and curl | Versions not recorded | Local and deployed API | Hub-key, CORS, error, and live checks; command/response screenshots remain to be added. |
| 9 | GitHub Actions and Render | GitHub Actions; Render free service | CI machine and deployed service | Clean database/contract check and live API smoke checks. |

### 2.3 Test accounts

Fictional seeded accounts only. Passwords and tokens are intentionally omitted.

| School ID | Role |
|---|---|
| `2099-0001` | HOST |
| `2099-0002` | PLAYER |
| `2099-0003` | PLAYER |
| `2099-0004` | PLAYER |
| `2099-0005` | PLAYER |
| `2099-0006` | PLAYER |
| `2099-0007` | HOST |

## 3. Manual tests with Postman

The collection contains 80 request definitions. The saved Runner screenshot in chat showed 75 assertions passed, 0 failed, and 0 runner errors. That run predates the current uncommitted question-bank/API changes. A Runner summary is not a substitute for the template's 25 individually recorded manual cases. **Pending:** record at least 25 requests here with the account, input, expected response, actual response, and pass/fail. Add the requested screenshots for one `201`, one `4xx` with its error body, and the two responses for a player rejoining.

| ID | Request / account / input | Expected | Actual | Pass? |
|---|---|---|---|---|
| TC-01 to TC-25 | Pending: enter 25 manually sent cases from your Postman history or repeat them individually. |  |  |  |

**Screenshots S3.1-S3.3:** pending capture from Postman.

## 4. Whole collection: Runner and Newman

| Collection | Requests | Assertions | Failed | Evidence |
|---|---:|---:|---:|---|
| `postman/QuizClimb-Week11-12.postman_collection.json` | 80 request definitions | 75 passed in the recorded Runner summary | 0 | Runner screenshot provided in chat; copy it into the final report. |
| Newman | Not run locally | Not recorded | Not recorded | A Newman terminal run and screenshot are still required by the template. |

One recorded Postman test checks that the player-three login returns HTTP 200:

```javascript
pm.test("Log in as player three returns 200", () => pm.response.to.have.status(200));
```

It proves that the response to that login request has the expected success status. **Screenshot S4.1** (Runner summary) and **S4.2** (Newman terminal summary) still need to be placed in the final PDF.

## 5. Unit tests with Jest

The checked-in unit tests cover ranking, finished-game result aggregation, and gameplay scoring boundaries including 0 ms, the time limit, and the time limit plus 1 ms.

| File | Test | Function | Mocked | Input and expected result |
|---|---|---|---|---|
| `tests/unit/example.results.service.test.js` | Equal scores share rank; next rank skips | `rankPlayers` | None | Scores 6824, 3900, 3900, 100 produce ranks 1, 2, 2, 4. |
| `tests/unit/example.results.service.test.js` | Incomplete player has no rank | `rankPlayers` | None | Incomplete player rank is null; completed player rank is 1. |
| `tests/unit/results.service.test.js` | Empty result when no finished games exist | `listFinishedGames` | `findFinishedGamePlayers` resolves to `[]` | `null` date returns an empty list. |
| `tests/unit/results.service.test.js` | Groups and sorts games; builds tied podium | `listFinishedGames` | `findFinishedGamePlayers` resolves to three seeded-shaped rows | Groups two games, sorts them, and gives two tied players rank 1. |
| `tests/unit/results.service.test.js` | Incomplete players remain unranked | `rankPlayers` | None | Incomplete player rank is null; completed player rank is 1. |
| `tests/unit/gameplay.service.test.js` | Scoring boundary cases | Gameplay scoring function | None | Checks zero elapsed time, the time limit, and one millisecond beyond the limit. |

The repository mock used is `jest.mock('../../src/repositories/results.repository', () => ({ findFinishedGamePlayers: jest.fn() }));`. It lets the service test control database-shaped rows without connecting to PostgreSQL; this can catch mistakes in grouping, sorting, or ranking. The template asks for the student's own explanation, so review and restate this in your own words before submission.

## 6. HTTP tests with Supertest

The current Jest run completed with 30 tests across 7 suites, all passing. The repository configures `npm test` to run Jest. The API and unit test files cover:

- Health and game information success responses; unknown route error format.
- Hub results with and without a key; allowed and unlisted CORS origins.
- Same `401 INVALID_CREDENTIALS` response for wrong password and unknown school ID.
- Valid `/auth/me`, safe profile fields, and host/player permissions.
- Registration creates a PLAYER without returning a password hash; weak password rejected.
- Host starts a game, two players join, question hides correctness, answer is recorded, duplicate answer rejected, leaderboard returned, and game closed.
- Invalid `since` value returns `400 INVALID_SINCE`.
- Question-set pagination, validation, nested question and choice handling, set-freeze behavior, and API documentation routes.

**Screenshot S6.1:** the template requires the full `npm test` output with suite and test totals. Add the screenshot from your own run. A separate test database is configured so test setup and cleanup do not use the development database; the configured name is `DB_NAME_TEST` or `<DB_NAME>_test`.

## 7. Coverage

The latest local `npm run test:coverage` run recorded **82.65% statements, 51.97% branches, 82.1% functions, and 84.7% lines**. This is above the 60% line-coverage target shown in the course scorecard, but branch coverage is lower and several user, player, and session paths remain untested. Add the S7.1 screenshot from your own run. Do not infer that uncovered code is correct merely from a coverage percentage.

## 8. Documentation against reality: Swagger UI

`npm run docs:check` passes and validates 29 documented OpenAPI operations. Jest also checks the documentation routes. The required manual comparison is not yet recorded: test one public operation, one protected operation that succeeds, and one protected operation that should fail; compare each actual response with the documented response.

**Screenshots S8.1-S8.2:** pending capture of Swagger UI with Authorize and one Try it out response.

## 9. Security from outside: browser and curl

The code and CI tests cover Hub-key protection, listed/unlisted CORS origins, invalid tokens, role permissions, malformed input handling, and safe error responses. The following command/output evidence is still needed for the template's browser/curl section; never include the real Hub key or a real token in a screenshot.

| ID | Check | Expected | Actual |
|---|---|---|---|
| SEC-01 | `/results` without Hub key | `401 HUB_KEY_REQUIRED` | Pending direct browser/curl evidence |
| SEC-02 | `/results` with Hub key | `200`, contract response | Pending direct curl evidence; redact the key |
| SEC-03 | CORS with allowed origin | Allow-origin header present | CI test exists; required curl screenshot pending |
| SEC-04 | CORS with unlisted origin | No allow-origin permission | CI test exists; required curl screenshot pending |
| SEC-05 | Broken JSON body | JSON `400`, no stack trace | Collection test exists; direct curl evidence pending |
| SEC-06 | Changed token | `401 INVALID_TOKEN` | Collection test exists; direct curl evidence pending |

**Screenshots S9.1-S9.2:** pending terminal output for the allowed and unlisted CORS origins.

## 10. Clean machine and live API: GitHub Actions and Render

### 10.1 GitHub Actions

The last recorded successful run is on `feature/auth`, not `main`, and predates the current question-bank changes. The current local branch has not yet been pushed, so its CI status is unknown. The CI job uses Node 22 and PostgreSQL 16 and creates a fresh database.

- Commit checked: `232973b` (base branch only)
- Run: [CS 313 check #20](https://github.com/bryanaaronmendones/quiz-climb-api/actions/runs/47363346830)
- Result: success for the base branch only; do not treat this as verification of current local changes.

The template specifically asks for the latest run on `main` and a screenshot of the Summary tab with scorecard A-O. That evidence is pending; this report does not claim that `feature/auth` has been merged into `main`.

### 10.2 Live smoke test

Live API base: <https://quiz-climb-api-bryanaaronmendones.onrender.com/api/v1>.

| # | Live step | Expected | Recorded result |
|---|---|---|---|
| 1 | `GET /health` | `200`, database `up` | Previously verified as successful; add the S10 screenshot. |
| 2 | `GET /game-info` | QuizClimb name, developer, and version | Previously verified as successful; add the S10 screenshot. |
| 3 | Admin login and host promotion | `200`; `200` | Not recorded on the deployed API. |
| 4 | Host creates a set/game; two players join | Created resources and successful joins | Not recorded on the deployed API. |
| 5 | Play to the end and close the game | Points awarded; close succeeds | Local collection evidence exists; live run not recorded. |
| 6 | `GET /results` with live Hub key | Completed game and ranks | Not recorded on the deployed API; keep the key private. |

The template asks for screenshot S10.2 of the live `/results` response. It is still needed.

## 11. Defects found and conclusion

### 11.1 Defect log

| # | Found by | What went wrong | Cause | Fix | Commit |
|---|---|---|---|---|---|
| D-01 | Postman Runner | Some gameplay requests showed “Empty request URL.” | Several request URL fields were blank in the collection. | Filled in the `{{baseUrl}}` session URLs and saved the requests. | Fix commit not identified in the evidence collected so far. |
| D-02 | Postman Runner / registration test | “Register new player” conflicted with an already-used school ID. | The test reused a school ID already present in the database. | Updated test registration IDs to unique values. | `c0dcd9` (`fix(test): use valid registration school IDs`). |
| D-03 | Render deploy logs | Start command failed: `sequelize-cli: not found`. | `sequelize-cli` was not available among runtime dependencies on Render. | Included the CLI in production dependencies. | `88e35f3` (`fix(deploy): install sequelize cli in production`). |
| D-04 | Render deploy logs | Admin creation failed because `ADMIN_PASSWORD` was shorter than 12 characters. | Render environment value did not meet the application's minimum length. | Changed the Render secret to a longer value; do not record the secret here. | Environment setting; no code commit. |

### 11.2 Results summary

| Tool | Cases / coverage | Passed | Failed | Known gap |
|---|---|---:|---:|---|
| Postman manual | 25 individually logged cases | Pending | Pending | Manual table and S3 screenshots required. |
| Postman Runner | 80 request definitions; 75 assertions in the recorded run | 75 assertions | 0 | S4 screenshots; Newman not run/documented. |
| Jest unit + Supertest | 30 tests across 7 suites in the current local run | 30 | 0 | Current branch still needs CI run; add S6.1 screenshot. |
| Swagger, browser/curl, live | CI route checks and two prior live smoke checks | Partial | Not fully recorded | Required manual response comparisons and screenshots remain. |

### 11.3 Conclusion

**Student to write 4-6 honest sentences in their own words after the remaining manual and live checks.** Include whether the API is ready for SE2, what remains untested, the main risk of Render's free plan, and which test should be added first. The template's authorship confirmation and name/date signature must also be completed by the student.

## Finalization checklist

- [ ] Record 25 or more individual Postman cases and add S3.1-S3.3 screenshots.
- [ ] Capture the Runner summary and run Newman; add S4.1-S4.2 screenshots.
- [ ] Add the complete `npm test` output screenshot and coverage totals/screenshot.
- [ ] Compare three Swagger operations and capture S8.1-S8.2.
- [ ] Capture SEC-03/SEC-04 curl evidence; redact keys and tokens.
- [ ] Push this branch, review its Actions scorecard, and complete the live gameplay/results smoke test.
- [ ] Write and sign the conclusion yourself.
- [ ] Export the finished report to PDF, save a copy as `docs/test-report.pdf`, then commit and push the final report.
