const nodemailer = require("nodemailer");
const mail = require("./mail");

console.log("settings found:", mail.enabled);
console.log("user:", mail.user);
console.log("password length:", mail.pass.length, "(should be 16)");

nodemailer
  .createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: mail.user, pass: mail.pass },
  })
  .verify()
  .then(() => console.log("LOGIN OK"))
  .catch((e) => console.log("FAILED:", e.message));