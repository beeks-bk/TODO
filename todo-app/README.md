# Team Task Manager

A beginner-friendly team task manager built with MongoDB, Express 5, React, and Node.js.

## Features

- Register and log in with a signed JWT. Passwords are hashed with bcryptjs.
- Create teams, invite existing accounts by email, and view your teams.
- Create projects for a team and tasks for a project.
- Assign tasks to team members, set a due date, and move tasks between To do, In progress, and Done.
- Add and view comments on tasks.
- Team membership is checked before project, task, and comment data is read or changed.

## Run locally

You need Node.js 18+ and MongoDB running locally or a MongoDB connection string.

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a long, private `JWT_SECRET`.
2. In one terminal, run the backend:

   ```bash
   cd backend
   npm install
   npm start
   ```

3. In another terminal, run the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Open http://localhost:5173. The API health endpoint is available at http://localhost:5000/health.

## Run with Docker

Docker Compose runs three containers: `mongodb`, `backend` and `frontend` (Nginx).
MongoDB keeps its data in the named volume `mongo-data`, and only port 80 is open.

```bash
cp .env.example .env
# Edit .env: set MONGO_PASSWORD and replace JWT_SECRET with a private random value.
docker compose up -d --build
```

Open http://localhost. Use `docker compose down` to stop the app; the database
volume is preserved. (`docker compose down -v` also deletes the data.)

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/teams` | List your teams |
| POST | `/api/teams` | Create a team |
| POST | `/api/teams/:teamId/members` | Add a member by email |
| GET / POST | `/api/teams/:teamId/projects` | List or create team projects |
| GET / POST | `/api/projects/:projectId/tasks` | List or create project tasks |
| PUT / DELETE | `/api/tasks/:taskId` | Update or delete a task |
| GET / POST | `/api/tasks/:taskId/comments` | List or add task comments |
| GET | `/health` | Check server health |

Send `Authorization: Bearer <token>` with protected API requests. A person must register before they can be invited to a team.
