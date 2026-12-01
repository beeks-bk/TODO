# MERN To-Do List

A simple to-do list app built with **MongoDB, Express, React and Node.js**.

## Features

- Add, edit and delete tasks
- Mark a task as completed or pending
- Filter: All / Pending / Completed
- Shows total, completed and pending counts
- Tasks are saved in MongoDB

## Folder structure

```
todo-app/
├── docker-compose.yml               runs frontend + backend + MongoDB
├── DOCKER_GUIDE.md                  Docker and EC2 instructions
├── .env.example                     MongoDB user/password for Docker
├── backend/                         Node.js + Express API
│   ├── Dockerfile                   backend image
│   ├── server.js                    starts the server
│   ├── config/db.js                 connects to MongoDB
│   ├── models/Task.js               what a task looks like
│   ├── controllers/taskController.js  add / get / edit / delete code
│   ├── routes/taskRoutes.js         API URLs
│   └── package.json
└── frontend/                        React app
    ├── Dockerfile                   builds React, serves it with Nginx
    ├── nginx.conf                   Nginx settings (proxies /api to backend)
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx                 starts React
        ├── App.jsx                  main page
        ├── api.js                   calls the backend
        ├── index.css                styles
        └── components/
            ├── TaskForm.jsx         add-task form
            └── TaskItem.jsx         one task (tick / edit / delete)
```

## API

| Method | URL              | What it does            |
|--------|------------------|-------------------------|
| GET    | /api/tasks       | get all tasks           |
| POST   | /api/tasks       | add a task              |
| PUT    | /api/tasks/:id   | edit / complete a task  |
| DELETE | /api/tasks/:id   | delete a task           |

## Run without Docker (for development)

You need Node.js 18+ and a MongoDB running on `localhost:27017`.

```bash
# Terminal 1 - backend
cd backend
cp .env.example .env
npm install
npm start

# Terminal 2 - frontend
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Run with Docker

The Dockerfiles and `docker-compose.yml` are in this folder. See
`DOCKER_GUIDE.md` for step-by-step instructions (including EC2).
