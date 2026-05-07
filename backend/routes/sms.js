const express = require("express");
const router = express.Router();

const sendSMS = require("../utils/sendSMS");

router.post("/send", async (req, res) => {
  try {

    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Phone and message are required"
      });
    }

    await sendSMS(phone, message);

    res.status(200).json({
      success: true,
      message: "SMS sent successfully"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to send SMS"
    });
  }
});

module.exports = router;