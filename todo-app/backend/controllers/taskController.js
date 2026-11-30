// The code that runs for each API request.
require('dns').setServers(['8.8.8.8', '8.8.4.4']);
const Task = require('../models/Task');

// GET /api/tasks - get all tasks, newest first
exports.getTasks = async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
};

// POST /api/tasks - add a new task
exports.createTask = async (req, res) => {
  const task = await Task.create({
    title: req.body.title,
    description: req.body.description,
  });
  res.status(201).json(task);
};

// PUT /api/tasks/:id - edit a task or mark it completed/pending
exports.updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,           // return the updated task
    runValidators: true, // check the rules in models/Task.js
  });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
};

// DELETE /api/tasks/:id - delete a task
exports.deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
};
