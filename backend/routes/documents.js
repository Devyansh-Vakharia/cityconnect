const express = require('express');
const router = express.Router();

const { DocumentApplication } = require('../models/Models');
const User = require('../models/User');

const { protect, authorize } = require('../middleware/auth');

const upload = require('../middleware/upload');

const sendSMS = require('../utils/sendSMS');

// Generate Tracking ID
const genTrackingId = () =>
  `DOC-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

// GET all documents of logged in user
router.get('/', protect, async (req, res) => {

  try {

    const docs = await DocumentApplication
      .find({ user: req.user._id })
      .sort('-createdAt');

    res.json({
      success: true,
      data: docs
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});

// APPLY document
router.post(
  '/',
  protect,
  upload.array('documents', 5),

  async (req, res) => {

    try {

      const {
        type,
        formData,
        signature
      } = req.body;

      // Uploaded files
      const documents = (req.files || []).map(f => ({

        name: f.originalname,
        url: `/uploads/${f.filename}`

      }));

      // Generate tracking ID
      const trackingId = genTrackingId();

      // Create application
      const app = await DocumentApplication.create({

        user: req.user._id,

        type,

        formData:
          typeof formData === 'string'
            ? JSON.parse(formData)
            : formData,

        signature,

        documents,

        trackingId

      });

      // Get user
      const user = await User.findById(req.user._id);

      console.log("USER:", user);

      // Send SMS
      if (user) {

        console.log("PHONE:", user.phone);
        console.log("DOCUMENT SMS RUNNING");

        await sendSMS(

          user.phone,

          `CityConnectHub: ${type} application submitted successfully. Tracking ID: ${trackingId}`

        );

        console.log("Document SMS Sent");

      }

      res.status(201).json({

        success: true,
        data: app

      });

    } catch (err) {

      console.log(err);

      res.status(500).json({

        success: false,
        message: err.message

      });

    }

  }
);

// GET single document
router.get('/:id', protect, async (req, res) => {

  try {

    const doc = await DocumentApplication.findOne({

      $or: [
        { _id: req.params.id },
        { trackingId: req.params.id }
      ]

    });

    if (!doc) {

      return res.status(404).json({

        success: false,
        message: 'Not found'

      });

    }

    res.json({

      success: true,
      data: doc

    });

  } catch (err) {

    res.status(500).json({

      success: false,
      message: err.message

    });

  }

});

// UPDATE document status
router.put(
  '/:id/status',
  protect,
  authorize('official', 'admin'),

  async (req, res) => {

    try {

      const doc = await DocumentApplication.findByIdAndUpdate(

        req.params.id,
        req.body,

        { new: true }

      );

      // Get user
      const user = await User.findById(doc.user);

      // Send status SMS
      if (user) {

        await sendSMS(

          user.phone,

          `CityConnectHub: Your ${doc.type} application status updated to ${doc.status}.`

        );

        console.log("Document Status SMS Sent");

      }

      res.json({

        success: true,
        data: doc

      });

    } catch (err) {

      res.status(500).json({

        success: false,
        message: err.message

      });

    }

  }
);

module.exports = router;