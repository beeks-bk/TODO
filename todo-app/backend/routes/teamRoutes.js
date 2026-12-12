const router = require('express').Router();
const auth = require('../middleware/auth');
const Team = require('../models/Team');
const User = require('../models/User');
const Project = require('../models/Project');
const { memberOf } = require('../middleware/teamAccess');
router.use(auth);
router.get('/', async (req, res) => res.json(await Team.find({ members: req.user._id }).populate('members', 'name email').sort({ createdAt: -1 })));
router.post('/', async (req, res) => {
  if (!req.body.name?.trim()) return res.status(400).json({ message: 'Team name is required' });
  const team = await Team.create({ name: req.body.name, createdBy: req.user._id, members: [req.user._id] });
  res.status(201).json(await team.populate('members', 'name email'));
});
router.post('/:teamId/members', async (req, res) => {
  if (!(await memberOf(req.params.teamId, req.user._id))) return res.status(404).json({ message: 'Team not found' });
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
  if (!user) return res.status(404).json({ message: 'No account found for that email' });
  res.json(await Team.findByIdAndUpdate(req.params.teamId, { $addToSet: { members: user._id } }, { new: true }).populate('members', 'name email'));
});
router.get('/:teamId/projects', async (req, res) => {
  if (!(await memberOf(req.params.teamId, req.user._id))) return res.status(404).json({ message: 'Team not found' });
  res.json(await Project.find({ team: req.params.teamId }).sort({ createdAt: -1 }));
});
router.post('/:teamId/projects', async (req, res) => {
  if (!(await memberOf(req.params.teamId, req.user._id))) return res.status(404).json({ message: 'Team not found' });
  if (!req.body.name?.trim()) return res.status(400).json({ message: 'Project name is required' });
  res.status(201).json(await Project.create({ name: req.body.name, description: req.body.description || '', team: req.params.teamId }));
});
module.exports = router;
