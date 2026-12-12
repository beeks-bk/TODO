const Team = require('../models/Team');
const Project = require('../models/Project');
const Task = require('../models/Task');

async function memberOf(teamId, userId) {
  return Boolean(await Team.exists({ _id: teamId, members: userId }));
}
async function projectForMember(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project || !(await memberOf(project.team, userId))) return null;
  return project;
}
async function taskForMember(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task || !(await projectForMember(task.project, userId))) return null;
  return task;
}
module.exports = { memberOf, projectForMember, taskForMember };
