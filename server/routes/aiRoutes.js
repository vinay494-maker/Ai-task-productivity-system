const express = require('express');
const router = express.Router();
const {
  getStatus,
  generateDescription,
  breakdownTask,
  getProductivitySuggestions,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/status', getStatus);
router.post('/generate-description', generateDescription);
router.post('/breakdown', breakdownTask);
router.post('/suggestions', getProductivitySuggestions);

module.exports = router;
