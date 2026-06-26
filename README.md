# Task Manager — Express.js REST API

A simple Task Manager web application built with **Express.js** demonstrating 5 functionalities, including 2 RESTful web services.

## Framework
- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla HTML / CSS / JavaScript (served by Express static middleware)

## 5 Functionalities

| # | Feature | Method | Endpoint | Type |
|---|---------|--------|----------|------|
| 1 | **Create Task** | POST | `/api/tasks` | ⭐ RESTful Web Service |
| 2 | **Get All Tasks** | GET | `/api/tasks` | ⭐ RESTful Web Service |
| 3 | **Get Single Task** | GET | `/api/tasks/:id` | Additional |
| 4 | **Update Task** | PUT | `/api/tasks/:id` | Additional |
| 5 | **Delete Task** | DELETE | `/api/tasks/:id` | Additional |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open browser
http://localhost:3000
```

## REST API Examples

### Create a Task (RESTful #1)
```bash
POST /api/tasks
Content-Type: application/json

{ "title": "Buy groceries", "description": "Milk and eggs" }
```

### Get All Tasks (RESTful #2)
```bash
GET /api/tasks
```

### Update a Task
```bash
PUT /api/tasks/:id
Content-Type: application/json

{ "title": "Updated title", "status": "completed" }
```

### Delete a Task
```bash
DELETE /api/tasks/:id
```
