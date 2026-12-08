// services/mailer.js
// Sends the verification code by email (with the nodemailer package).
// If no mail account is set in config/mail.js, it prints the code in the server terminal instead.

const mail = require("../config/mail");

const WHY = {
  login: "log in to Book Nook",
  register: "finish creating your Book Nook account",
};

// Returns true if a real email was sent, false if the code was only printed in the terminal.
async function sendCode(email, code, purpose) {
  if (!mail.enabled) {
    console.log("\n=======================================");
    console.log(" Verification code for " + email + ": " + code);
    console.log(" (no email account is set up, so it is shown here)");
    console.log("=======================================\n");
    return false;
  }
  const nodemailer = require("nodemailer"); // loaded only when real emails are on
  const transporter = nodemailer.createTransport({
    host: mail.host,
    port: mail.port,
    secure: mail.port === 465,
    auth: { user: mail.user, pass: mail.pass },
  });
  await transporter.sendMail({
    from: mail.from,
    to: email,
    subject: "Your Book Nook code: " + code,
    text:
      "Your Book Nook verification code is " + code + ".\n\n" +
      "Type it to " + (WHY[purpose] || "continue") + ". It works for 10 minutes.\n" +
      "If you did not ask for this code, you can ignore this email.",
  });
  return true;
}

module.exports = { sendCode };
