const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/analytics.controller');

router.get('/suppliers',           controller.supplierAnalysis);
router.get('/customer-history/:id', controller.customerHistory);
router.get('/top-products',        controller.topProducts);

module.exports = router;