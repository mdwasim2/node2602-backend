const nodemailer = require("nodemailer");

const sendEmail = async (to, otp, name = "User", purpose = "verification") => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email credentials are not configured");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `Your ${purpose} OTP`,
    text: `Hello ${name}, your OTP is ${otp}. It expires in 10 minutes.`,
  });
};

module.exports = { sendEmail };