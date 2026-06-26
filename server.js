const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── In-Memory "Database" ─────────────────────────────────────────────────────
let tasks = [
  { id: uuidv4(), title: 'Buy groceries',   description: 'Milk, eggs, bread', status: 'pending',   createdAt: new Date().toISOString() },
  { id: uuidv4(), title: 'Submit assignment', description: 'Framework + REST',  status: 'pending',   createdAt: new Date().toISOString() },
  { id: uuidv4(), title: 'Read textbook',    description: 'Chapter 5 & 6',     status: 'completed', createdAt: new Date().toISOString() },
];

// ═══════════════════════════════════════════════════════════════════════════════
//  RESTful Web Services
// ═══════════════════════════════════════════════════════════════════════════════

// ── [REST #1] GET /api/tasks ── Get all tasks ─────────────────────────────────
app.get('/api/tasks', (req, res) => {
  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// ── [REST #2] POST /api/tasks ── Create a new task ───────────────────────────
app.post('/api/tasks', (req, res) => {
  const { title, description } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ success: false, message: 'Title is required.' });
  }

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    description: (description || '').trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json({ success: true, data: newTask });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  Additional Functionalities (3 – 5)
// ═══════════════════════════════════════════════════════════════════════════════

// ── [Func #3] GET /api/tasks/:id ── Get a single task ────────────────────────
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }
  res.status(200).json({ success: true, data: task });
});

// ── [Func #4] PUT /api/tasks/:id ── Update a task ────────────────────────────
app.put('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const { title, description, status } = req.body;
  const validStatuses = ['pending', 'in-progress', 'completed'];

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  tasks[index] = {
    ...tasks[index],
    title:       title       ?? tasks[index].title,
    description: description ?? tasks[index].description,
    status:      status      ?? tasks[index].status,
    updatedAt: new Date().toISOString(),
  };

  res.status(200).json({ success: true, data: tasks[index] });
});

// ── [Func #5] DELETE /api/tasks/:id ── Delete a task ─────────────────────────
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const deleted = tasks.splice(index, 1)[0];
  res.status(200).json({ success: true, message: 'Task deleted.', data: deleted });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Task Manager API running at http://localhost:${PORT}`);
});
