require("dotenv").config();

// console.log("SID:", process.env.TWILIO_ACCOUNT_SID);

const twilio = require("twilio");

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

const sendSMS = async (phone, message) => {
    try {

        await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });

        console.log("SMS Sent");

    } catch (err) {

        console.log("SMS Error:", err.message);
    }
};

module.exports = sendSMS;