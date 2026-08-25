# Deploy to Render (Backend + Static Frontend)

Prerequisites:
- Render account connected to your GitHub.
- Repository: `vinaykatkam1/Employee_Management_System` on GitHub.

Steps — Backend (Spring Boot):
1. Go to Render → New → Web Service.
2. Connect your GitHub repo and select `vinaykatkam1/Employee_Management_System`.
3. Set Branch: `main` and Root Directory: `backend`.
4. Environment: choose `Docker` (recommended for Java 21) or `Environment: Node` is not applicable — choose Docker.
5. If Docker: Render will detect `backend/Dockerfile` in the repo. Build and deploy.
6. If not using Docker: set Build Command: `./mvnw -DskipTests package` and Start Command: `java -jar target/*.jar`.
7. Create a Managed Postgres on Render (New → Database → PostgreSQL). Copy the connection string.
8. In your Web Service → Environment → set variables:
   - `SPRING_PROFILES_ACTIVE` = `supabase`
   - `DATABASE_JDBC_URL` = `<your postgres jdbc string>`
   OR set `SUPABASE_JDBC_URL` or `SUPABASE_HOST`/`SUPABASE_DB`/`SUPABASE_USER`/`SUPABASE_PASSWORD` accordingly.
9. Deploy and note the public backend URL (e.g., `https://your-backend.onrender.com`).

Steps — Frontend (Static Site on Render):
1. Render → New → Static Site.
2. Connect GitHub repo and select Branch: `main`, Root Directory: `frontend`.
3. Build Command: `npm ci && npm run build`
4. Publish Directory: `dist`
5. Environment Variable: `VITE_API_BASE_URL` = `https://<your-backend-domain>/api` (update after backend is live).
6. Deploy and note the frontend URL.

Notes:
- CORS is already allowed in `WebConfig` (`allowedOrigins("*")`).
- The repo contains `render.yaml` and `backend/Dockerfile` to help render auto-deploy.
