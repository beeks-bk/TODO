const router = require('express').Router();
const auth = require('../middleware/auth');
const { taskForMember, projectForMember, memberOf } = require('../middleware/teamAccess');
const Task = require('../models/Task');
router.use(auth);
router.put('/tasks/:taskId', async (req, res) => {
  const task = await taskForMember(req.params.taskId, req.user._id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  const changes = {};
  for (const field of ['title', 'description', 'status', 'dueDate']) if (req.body[field] !== undefined) changes[field] = req.body[field];
  if (req.body.assignee !== undefined) {
    const project = await projectForMember(task.project, req.user._id);
    if (req.body.assignee && !(await memberOf(project.team, req.body.assignee))) return res.status(400).json({ message: 'Assignee must be on this team' });
    changes.assignee = req.body.assignee || null;
  }
  Object.assign(task, changes);
  await task.save();
  res.json(await task.populate('assignee', 'name email'));
});
router.delete('/tasks/:taskId', async (req, res) => {
  const task = await taskForMember(req.params.taskId, req.user._id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  await task.deleteOne();
  res.json({ message: 'Task deleted' });
});
module.exports = router;
