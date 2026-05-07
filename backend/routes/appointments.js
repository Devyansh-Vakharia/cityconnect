const express = require('express');
const router = express.Router();

const { Appointment } = require('../models/Models');
const User = require('../models/User');

const { protect } = require('../middleware/auth');

const sendSMS = require('../utils/sendSMS');


// GET all appointments
// GET all appointments
router.get('/', protect, async (req, res) => {

  try {

    let appts;

    if (
      req.user.role === 'admin' ||
      req.user.role === 'official'
    ) {

      appts = await Appointment
        .find()
        .sort('-createdAt');

    }

    else {

      appts = await Appointment
        .find({ user: req.user._id })
        .sort('-createdAt');

    }

    res.json({

      success: true,

      data: appts

    });

  }

  catch (err) {

    console.log(err);

    res.status(500).json({

      success: false,

      message: err.message

    });

  }

});


// GET available slots
router.get('/slots', protect, async (req, res) => {

  const { date, office, type } = req.query;

  const allSlots = [
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '14:00',
    '14:30',
    '15:00',
    '15:30',
    '16:00'
  ];

  try {

    const booked = await Appointment.find({

      date: {
        $gte: new Date(date),
        $lt: new Date(new Date(date).getTime() + 86400000)
      },

      office,
      type,

      status: {
        $in: ['booked', 'confirmed']
      }

    }).select('timeSlot');

    const bookedSlots = booked.map(a => a.timeSlot);

    const available = allSlots.filter(
      s => !bookedSlots.includes(s)
    );

    res.json({
      success: true,
      data: available
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});


// BOOK appointment
router.post('/', protect, async (req, res) => {

  try {

    // Generate token
    const tokenNumber =
      `TKN-${Date.now().toString().slice(-6)}`;

    // Create appointment
    const appt = await Appointment.create({

      user: req.user._id,
      tokenNumber,

      ...req.body

    });

    // Get user
    const user = await User.findById(req.user._id);

    console.log("USER DATA:", user);

    // Send SMS
    if (user && user.phone) {

      console.log("PHONE:", user.phone);
      console.log("TOKEN:", tokenNumber);
      console.log("SMS BLOCK RUNNING");

      await sendSMS(

        user.phone,

        `📅 CityConnectHub: Dear ${user.name}, your appointment has been booked successfully. 🎫 Token Number: ${tokenNumber}. Please visit the office on your selected schedule. ✅`

      );

      console.log("Appointment SMS Sent");

    }

    res.status(201).json({

      success: true,
      data: appt

    });

  } catch (err) {

    console.log(err);

    res.status(500).json({

      success: false,
      message: err.message

    });

  }

});


// CANCEL appointment
router.put('/:id/cancel', protect, async (req, res) => {

  try {

    const appt = await Appointment.findOneAndUpdate(

      {
        _id: req.params.id,
        user: req.user._id
      },

      {
        status: 'cancelled'
      },

      {
        new: true
      }

    );

    // Get user
    const user = await User.findById(req.user._id);

    // Send cancellation SMS
    if (user && user.phone) {

      await sendSMS(

        user.phone,

        `❌ CityConnectHub: Dear ${user.name}, your appointment has been cancelled successfully.`

      );

      console.log("Appointment Cancel SMS Sent");

    }

    res.json({

      success: true,
      data: appt

    });

  } catch (err) {

    res.status(500).json({

      success: false,
      message: err.message

    });

  }

});

module.exports = router;