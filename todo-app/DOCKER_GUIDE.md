# Docker Guide

The Docker files live inside the `todo-app` folder, next to the source code:

```
todo-app/
├── docker-compose.yml      runs frontend, backend and MongoDB
├── .env.example            copy to .env and set your password
├── backend/
│   ├── Dockerfile
│   └── .dockerignore
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── .dockerignore
```

Run every `docker compose` command from inside `todo-app/`.

## How it works

```
Browser --port 80--> frontend (Nginx + React)
                         | /api requests
                         v
                     backend (Express, port 5000)
                         |
                         v
                     mongodb (port 27017) --> volume "mongo-data"
```

- Only the **frontend** has a `ports:` entry, so only port 80 is open to the outside.
- **backend** and **mongodb** are only reachable inside the network Docker Compose
  creates automatically for the project.
- Containers find each other by service name: Nginx uses `http://backend:5000`,
  the backend uses `mongodb://...@mongodb:27017`.
- The volume `mongo-data` keeps the tasks when containers are stopped or removed.

## Run on AWS EC2 (Ubuntu)

**1. Launch the instance**
- Ubuntu 22.04 or 24.04, t2.micro / t3.micro (or bigger)
- Security group inbound rules:
  - SSH (22) from **My IP**
  - HTTP (80) from **Anywhere**
- Do **not** open 5000 or 27017.

**2. Connect**
```bash
ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>
```

**3. Install Docker and Docker Compose**
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker ubuntu
exit
```
Log in again with `ssh` so the group change applies, then check:
```bash
docker --version
docker compose version
```

**4. Copy the project to EC2**

Either with git:
```bash
git clone https://github.com/beeks-bk/TODO.git
cd TODO/todo-app
```
or from your PC:
```bash
scp -i your-key.pem -r todo-app ubuntu@<EC2-PUBLIC-IP>:~/
ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>
cd ~/todo-app
```

**5. Create the `.env` file** (inside `todo-app`, next to `docker-compose.yml`):
```bash
cp .env.example .env
nano .env
```
Put this inside (choose your own password, letters and numbers only), then save with `Ctrl+O`, `Enter`, `Ctrl+X`:
```
MONGO_USER=admin
MONGO_PASSWORD=yourStrongPassword123
```

**6. Start the app**
```bash
docker compose up -d --build
docker compose ps
```
Open `http://<EC2-PUBLIC-IP>` in your browser.

## Test that data is saved (persistence)

1. Add a few tasks in the browser.
2. Stop and remove the containers:
   ```bash
   docker compose down
   ```
3. Start them again:
   ```bash
   docker compose up -d
   ```
4. Refresh the page - the tasks are still there.

> `docker compose down -v` also deletes the volume, which **deletes all tasks**.

## Useful commands

```bash
docker compose ps                 # list containers
docker compose logs backend       # backend logs
docker compose logs -f            # follow all logs
docker compose restart backend    # restart one service
docker compose down               # stop everything (data is kept)
docker compose exec mongodb mongosh -u admin -p   # open the database
```

Inside `mongosh`:
```
use tododb
db.tasks.find()
```
