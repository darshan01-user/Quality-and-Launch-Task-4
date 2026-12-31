# Production Launch Checklist — Coaching Institute App

## 1. Database & Schema Readiness
- [x] PostgreSQL schema verified with proper foreign keys and unique constraints (`prisma/schema.prisma`).
- [x] All migrations committed and reproducible (`npx prisma migrate deploy`).
- [x] Test database isolated from production (`NODE_ENV=test`).

## 2. Automated Testing & QA
- [x] End-to-end Playwright test suite covering 3 core user journeys (`auth.spec.js`, `enrollment.spec.js`, `mock-test.spec.js`).
- [x] All 12 automated tests passing locally and in CI (`workers: 1`).
- [x] Automated test data setup and teardown configured (`global-setup.js`).

## 3. CI/CD & Artifacts
- [x] GitHub Actions workflow configured in `.github/workflows/playwright.yml`.
- [x] Playwright HTML report generated and uploaded as a CI build artifact.

## 4. Environment & Security
- [x] Sensitive credentials excluded from version control (`.env` in `.gitignore`).
- [x] `.env.example` documented with required environment variables (`DATABASE_URL`, `PORT`, `NODE_ENV`).
- [x] Authentication routes enforce credential validation and protected route redirects.

## 5. Post-Deploy Smoke Verification
- [ ] Verify Live URL loads the login/registration screen cleanly.
- [ ] Complete a live student registration, course enrollment, and mock test submission.
-