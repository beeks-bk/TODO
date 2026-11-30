# Docker Guide

These are the Docker files for the `todo-app`. Write them (or copy them)
into the app folder like this:

```
todo-app/
├── docker-compose.yml      <- docker-compose.yml
├── .env                    <- copy of .env.example (set your password)
├── backend/
│   ├── Dockerfile          <- backend/Dockerfile
│   └── .dockerignore       <- backend/.dockerignore
└── frontend/
    ├── Dockerfile          <- frontend/Dockerfile
    ├── nginx.conf          <- frontend/nginx.conf
    └── .dockerignore       <- frontend/.dockerignore
```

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
- **backend** and **mongodb** are only reachable inside the Docker network `todo-network`.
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
git clone <your-repo-url> todo-app
```
or from your PC:
```bash
scp -i your-key.pem -r todo-app ubuntu@<EC2-PUBLIC-IP>:~/
```

**5. Add the Docker files** (as shown at the top of this guide), then create `.env`:
```bash
cd ~/todo-app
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
docker exec -it todo-mongodb mongosh -u admin -p   # open the database
```

Inside `mongosh`:
```
use tododb
db.tasks.find()
```
