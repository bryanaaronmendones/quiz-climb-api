# QuizClimb API Test Report

**Project:** QuizClimb API  
**Report date:** December 4, 2026  
**Repository branch:** `feature/auth`  
**Release commit:** `065ffe6` (`docs: add verified live API URL`)

## Result

The latest recorded GitHub Actions CS 313 check passed. The Postman collection run passed all 75 requests, and the deployed API passed its health and game-information checks.

## Verification evidence

| Check | Environment | Result | Evidence |
|---|---|---|---|
| CS 313 automatic contract and setup check | GitHub Actions | Passed on the latest recorded run for commit `065ffe6` | [Workflow run](https://github.com/bryanaaronmendones/quiz-climb-api/actions/runs/47357263480) |
| Week 11-12 Postman collection | Local API at `http://localhost:3001/api/v1` | 75 passed, 0 failed | Postman Runner screenshot recorded December 4, 2026 |
| `GET /health` | Deployed API | HTTP 200; database reported `up` | Live API smoke check |
| `GET /game-info` | Deployed API | HTTP 200; returned the QuizClimb project metadata | Live API smoke check |

## What was covered

- Account registration, login, token-protected account access, and role permissions.
- Question-set access and validation.
- Game creation, player joins, question reads, answer submissions, game completion, and leaderboard/results behavior.
- Database migrations and seed data through the CS 313 automatic check.
- Deployed service startup and database connectivity through the live health endpoint.

## Notes and limits

- The Postman run and the GitHub Actions check are separate runs in different environments; the Postman result uses the local API, while Actions uses its own CI database and configuration.
- This report records the latest evidence already captured. It does not claim a load, stress, or security penetration test.
- Render's free service can sleep while idle, so the first live request after a quiet period may take longer.

## Evidence locations

- API contract and endpoint details: [`api-reference.md`](api-reference.md).
- Test code: `tests/api/` and `tests/unit/`.
- Live API: <https://quiz-climb-api-bryanaaronmendones.onrender.com/api/v1>.
