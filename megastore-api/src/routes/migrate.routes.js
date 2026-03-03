const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/migrate.controller');

router.post('/', controller.runMigration);

module.exports = router;