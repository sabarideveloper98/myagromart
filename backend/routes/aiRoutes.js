const express = require('express');
const router = express.Router();
const { getMedicineSuggestion } = require('../controllers/aiController');

router.post('/suggest', getMedicineSuggestion);

module.exports = router;
