const router = require('express').Router();
const auth = require('../middleware/auth');
const { memberOf, projectForMember } = require('../middleware/teamAccess');
const Task = require('../models/Task');
router.use(auth);
router.get('/projects/:projectId/tasks', async (req, res) => {
  if (!(await projectForMember(req.params.projectId, req.user._id))) return res.status(404).json({ message: 'Project not found' });
  res.json(await Task.find({ project: req.params.projectId }).populate('assignee', 'name email').sort({ createdAt: -1 }));
});
router.post('/projects/:projectId/tasks', async (req, res) => {
  const project = await projectForMember(req.params.projectId, req.user._id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  if (!req.body.title?.trim()) return res.status(400).json({ message: 'Task title is required' });
  const { title, description = '', status = 'todo', assignee = null, dueDate = null } = req.body;
  if (assignee && !(await memberOf(project.team, assignee))) return res.status(400).json({ message: 'Assignee must be on this team' });
  const task = await Task.create({ project: project._id, title, description, status, assignee: assignee || null, dueDate: dueDate || null });
  res.status(201).json(await task.populate('assignee', 'name email'));
});
module.exports = router;
