# Run the team task manager with Docker

The Express backend and MongoDB start together inside the same backend container.
MongoDB listens only on the container's loopback address. Docker stores its database
files in the `mongo-data` volume, so they remain after the container stops.

## Start from the app folder

```powershell
cd todo-app
Copy-Item .env.example .env
```

Edit `.env` and replace `JWT_SECRET` with a private random value. Then run:

```powershell
docker compose up --build
```

Open the app at http://localhost. The backend is also exposed at http://localhost:5000
and its health endpoint is http://localhost:5000/health.

To stop the containers while preserving database data:

```powershell
docker compose down
```

To stop the containers and erase the saved database data:

```powershell
docker compose down --volumes
```

You can also use this folder's `docker-compose.yml` as a shortcut. Copy
`.env.example` to `.env` in this folder, set `JWT_SECRET`, and run
`docker compose up --build` here.
