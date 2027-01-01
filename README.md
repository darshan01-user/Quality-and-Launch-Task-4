Stage 4: Quality & Launch

A full-stack retail web application built with Node.js, Express, PostgreSQL, and Prisma, featuring automated end-to-end testing with Playwright and a GitHub Actions CI/CD pipeline.

🔗 Submission Links

• Live Deployed URL: https://quality-and-launch-task-4.onrender.com
• CI/CD Pipeline (GitHub Actions): https://github.com/darshan01-user/Quality-and-Launch-Task-4/actions/runs/52965525356
• Test Coverage & Report: https://github.com/darshan01-user/Quality-and-Launch-Task-4/actions/runs/52965525356
• Demo Video: https://www.loom.com/share/bcfad39f29db46cebe26b35caf64b0dd
 https://www.loom.com/share/a975b5110d7e43acb701d3a6120b771b
🗄️ Database Architecture (PostgreSQL)

This project uses PostgreSQL with relational integrity enforced via Prisma migrations:
• Foreign Keys & Relations: Proper relational mappings between users, locations/stores, orders, and records with ON DELETE / ON UPDATE referential actions.
• Constraints & Indexing: Unique constraints (e.g., emails/identifiers), non-null checks, default timestamps, and indexes on frequently queried columns.
• Migrations: Managed via Prisma Migrate (prisma/migrations/) to ensure reproducible schema updates across local, CI, and production environments.

⚙️ Environment Configuration

Create a .env file in the root directory based on .env.example:
env
PORT=3000
NODE_ENV=production
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME?schema=public"
SESSION_SECRET="your_secure_random_secret"
Use code with caution.

🚀 Local Setup & Running the App

1. Install dependencies:bash
npm install
Use code with caution.
2. Generate Prisma Client & Run Migrations:bash
npx prisma generate
npx prisma migrate deploy
Use code with caution.
3. Start the server:bash
npm start
Use code with caution.
The application will run at http://localhost:3000.

🧪 Automated Testing & Coverage (Playwright)

End-to-end tests cover critical user journeys, database persistence, and automated test data setup/teardown.
• Run all Playwright tests:bash
npx playwright test
Use code with caution.
• View the HTML test report:bash
npx playwright show-report
Use code with caution.
• Test Data Setup & Teardown: Each test suite seeds isolated test records prior to execution and cleans up test entries afterward to keep the database deterministic.

🔄 CI/CD Pipeline

The GitHub Actions workflow (.github/workflows/ci.yml) automatically runs on every push and pull request:
1. Spins up a clean PostgreSQL service container.
2. Installs dependencies and applies Prisma database migrations (npx prisma migrate deploy).
3. Installs Playwright browsers and executes the full end-to-end test suite.
4. Uploads the Playwright HTML Test & Coverage Report as a build artifact.

✅ Production Launch Checklist

• [x] Database & Migrations: PostgreSQL schema deployed with foreign keys, constraints, and indexes.
• [x] Environment Variables: Secrets (DATABASE_URL, SESSION_SECRET) configured securely in the hosting platform (not committed to Git).
• [x] Automated Tests: All critical user flows verified with passing Playwright E2E tests and clean data teardown.
• [x] CI/CD Verification: GitHub Actions pipeline passes with green checks and generates test reports.
• [x] Deployment Health Check: Live URL verified in an incognito browser session for routing, API responses, and database persistence.
• [x] Security: CSRF/session protections enabled and sensitive files (.env, node_modules/) excluded via .gitignore.
