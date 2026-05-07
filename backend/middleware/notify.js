const { Notification } = require('../models/Models');

// ─── IN-APP NOTIFICATION ─────────────────────────────────
exports.createNotification = async (userId, { title, message, type, data }) => {
  try {
    await Notification.create({ user: userId, title, message, type, data });
  } catch (err) {
    console.error('Notification error:', err);
  }
};

// ─── SMS (Twilio) ────────────────────────────────────────
exports.sendSMS = async (phone, message) => {
  if (!process.env.TWILIO_ACCOUNT_SID) return;
  try {
    const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    await twilio.messages.create({ body: message, from: process.env.TWILIO_PHONE_NUMBER, to: phone });
  } catch (err) {
    console.error('SMS error:', err.message);
  }
};

// ─── EMAIL (Nodemailer) ──────────────────────────────────
exports.sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER) return;
  try {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({ from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`, to, subject, html });
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// ─── COMPLAINT STATUS NOTIFICATION ──────────────────────
exports.notifyComplaintUpdate = async (complaint, user) => {
  const statusMessages = {
    verified:    'Your complaint has been verified by our team.',
    assigned:    `Your complaint has been assigned to ${complaint.department}.`,
    in_progress: 'Work on your complaint has begun.',
    resolved:    'Great news! Your complaint has been resolved. Please rate the service.',
    rejected:    'Your complaint has been reviewed and closed.',
  };
  const msg = statusMessages[complaint.status];
  if (!msg) return;

  await exports.createNotification(user._id, {
    title: `Complaint ${complaint.ticketId} Updated`,
    message: msg,
    type: 'complaint_update',
    data: { ticketId: complaint.ticketId, status: complaint.status }
  });

  if (user.smsOptIn && user.phone) {
    await exports.sendSMS(user.phone,
      `CityConnect: [${complaint.ticketId}] ${msg} Track: cityconnect.in/track/${complaint.ticketId}`);
  }

  if (user.emailOptIn && user.email) {
    await exports.sendEmail({
      to: user.email,
      subject: `Complaint Update: ${complaint.ticketId}`,
      html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#3B82F6">CityConnect Hub</h2>
        <p>Dear ${user.name},</p>
        <p>${msg}</p>
        <p><strong>Ticket:</strong> ${complaint.ticketId}</p>
        <p><strong>Status:</strong> ${complaint.status.replace('_',' ').toUpperCase()}</p>
        <a href="${process.env.CLIENT_URL}/track/${complaint.ticketId}" 
           style="background:#3B82F6;color:white;padding:10px 20px;border-radius:6px;text-decoration:none">
          Track Complaint
        </a>
      </div>`
    });
  }
};
