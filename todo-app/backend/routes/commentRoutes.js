const router = require('express').Router();
const auth = require('../middleware/auth');
const { taskForMember } = require('../middleware/teamAccess');
const Comment = require('../models/Comment');
router.use(auth);
router.get('/tasks/:taskId/comments', async (req, res) => {
  if (!(await taskForMember(req.params.taskId, req.user._id))) return res.status(404).json({ message: 'Task not found' });
  res.json(await Comment.find({ task: req.params.taskId }).populate('author', 'name email').sort({ createdAt: 1 }));
});
router.post('/tasks/:taskId/comments', async (req, res) => {
  if (!(await taskForMember(req.params.taskId, req.user._id))) return res.status(404).json({ message: 'Task not found' });
  if (!req.body.text?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });
  const comment = await Comment.create({ task: req.params.taskId, author: req.user._id, text: req.body.text });
  res.status(201).json(await comment.populate('author', 'name email'));
});
module.exports = router;
