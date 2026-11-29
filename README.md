# PathwayOnboard

A standalone React + Vite onboarding workflow with a role-aware Express API and seeded JSON data. No database or external service is required for the demo.

## Run locally

Requires Node.js 20 or newer.

```powershell
cd pathway-onboard
npm.cmd install
npm.cmd run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API runs on port 4000 and is proxied by Vite. `npm.cmd run build` creates the production frontend bundle, and `npm.cmd test` runs the decision-path tests.

## Project layout

- `src/App.jsx` — Overview and the `DecisionTreeWizard`, `OnboardingTracker`, `KycLetterGenerator`, and `ComplianceMatrix` screens.
- `src/styles.css` — Tailwind CSS and print styles.
- `server/index.js` — Express REST API, role checks, validation, and task updates.
- `server/data.js` — In-memory seed records for two onboarding cases and the Kenyan reference matrix.
- `server/decision.js` — Testable initial workflow recommendation logic.

## API and roles

The demo API supports `GET /api/health`, `GET /api/cases`, `GET /api/matrix`, `POST /api/decision`, and `PATCH /api/cases/:id/tasks/:taskIndex`. Use the `x-user-role` header (`employer`, `candidate`, or `legal`) to select a role. Checklist updates are limited to employer and legal roles. Data is held in memory and resets when the API restarts; replace the data module with MongoDB persistence and real authentication before production use.

The seeded Kenya references are operational prompts, not legal determinations. Refugee/alien identity documents and renewal receipts do not by themselves establish work authorization. Confirm current eligibility, contract classification, tax obligations, and financial-provider KYC requirements with qualified local professionals and the relevant institution. The KYC letter is a truthful, editable template and does not guarantee account approval.
