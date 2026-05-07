const express = require('express');
const router = express.Router();

const EMERGENCY_CONTACTS = [
  { name: 'Police', number: '100', icon: '🚔', color: '#3B82F6' },
  { name: 'Fire Brigade', number: '101', icon: '🚒', color: '#EF4444' },
  { name: 'Ambulance', number: '108', icon: '🚑', color: '#10B981' },
  { name: 'Disaster Management', number: '1800-22-0044', icon: '⚠️', color: '#F59E0B' },
  { name: 'Women Helpline', number: '1091', icon: '👩', color: '#8B5CF6' },
  { name: 'Child Helpline', number: '1098', icon: '👦', color: '#06B6D4' },
  { name: 'MCGM Control Room', number: '1916', icon: '🏙️', color: '#6366F1' },
  { name: 'Electricity (BEST)', number: '1912', icon: '⚡', color: '#EAB308' },
];

router.get('/contacts', (req, res) => {
  res.json({ success: true, data: EMERGENCY_CONTACTS });
});

// POST /api/emergency/sos — log emergency with location
router.post('/sos', async (req, res) => {
  const { lat, lng, type, userId } = req.body;
  console.log(`🆘 SOS Alert: ${type} at ${lat},${lng} from user ${userId}`);
  // In production: notify nearby officials, log to DB, send SMS to family
  res.json({ success: true, message: 'SOS received. Help is on the way.', emergencyId: `SOS-${Date.now()}` });
});

module.exports = router;
