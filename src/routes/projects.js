/**
 * Project routes: map HTTP methods and paths to controller actions.
 */

const express = require('express');
const controller = require('../controllers/projectController');

const router = express.Router();

router.post('/', controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id/status', controller.updateStatus);
router.delete('/:id', controller.remove);

module.exports = router;
