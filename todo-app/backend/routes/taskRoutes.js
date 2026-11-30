// Connects each URL to a controller function.
const express = require('express');
const controller = require('../controllers/taskController');

const router = express.Router();

router.get('/', controller.getTasks);
router.post('/', controller.createTask);
router.put('/:id', controller.updateTask);
router.delete('/:id', controller.deleteTask);

module.exports = router;
