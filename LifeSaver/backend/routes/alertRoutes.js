// routes/alertRoutes.js
const express = require('express');
const { triggerAlert, cancelAlert, updateLocation, getHospitals } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/trigger', triggerAlert);
router.post('/cancel', cancelAlert);
router.post('/location', updateLocation);
router.get('/hospitals', getHospitals);

module.exports = router;
