# Frontend deployment options

This document shows exact steps to deploy the `frontend` app from this repo.

Option A — GitHub Pages (automated via Actions)
1. Ensure the workflow `.github/workflows/deploy-frontend.yml` exists (it does).
2. The workflow builds `frontend` and publishes `frontend/dist` to `gh-pages` branch.
3. After a successful run, the site will be at: `https://<github-username>.github.io/Employee_Management_System/`.

Option B — Vercel
1. Go to https://vercel.com/new and import repository `vinaykatkam1/Employee_Management_System`.
2. In Project Settings set Root Directory to `frontend`.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Set Environment Variable: `VITE_API_BASE_URL` -> `https://<backend-url>/api`.

Option C — Render (Static Site)
Follow instructions in `../render/README.md` under "Frontend".

Important: The frontend reads `VITE_API_BASE_URL` (falls back to `http://localhost:8080/api`).
Set that env var in whichever host you use.
