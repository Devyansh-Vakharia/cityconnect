// routes/environment.js
const express = require('express');
const r = express.Router();

r.get('/aqi', async (req, res) => {
  try {
    const { lat = 19.076, lon = 72.877 } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (apiKey) {
      const fetch = (...args) => import('node-fetch').then(({default: f}) => f(...args));
      const aqiRes = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`);
      const aqiData = await aqiRes.json();
      const wxRes  = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
      const wxData = await wxRes.json();
      return res.json({ success: true, aqi: aqiData, weather: wxData });
    }
    // Mock data if no API key
    res.json({
      success: true,
      aqi: { list: [{ main: { aqi: 3 }, components: { pm2_5: 45, pm10: 78, no2: 32, o3: 55 } }] },
      weather: { main: { temp: 31, humidity: 72 }, weather: [{ main: 'Clouds', description: 'partly cloudy' }], wind: { speed: 4.2 } }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = r;
