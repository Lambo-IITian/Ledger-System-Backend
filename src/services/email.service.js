require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Bank Ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Bank Ledger";
  const text = `Hello ${name},\n\nWelcome to Bank Ledger! Your account has been successfully created.\n\nIf you have any questions, feel free to reach out to our support team.\n\nBest regards,\nBank Ledger Team`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333;">Welcome to Bank Ledger!</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Your account has been successfully created. We're excited to have you on board!</p>
      <p>You can now log in and start managing your finances with Bank Ledger.</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Account Email:</strong> ${userEmail}</p>
      </div>
      <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
      <p style="margin-top: 30px; color: #666;">
        Best regards,<br/>
        <strong>Bank Ledger Team</strong>
      </p>
    </div>
  `;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Alert";
  const text = `Hello ${name},\n\nA transaction of amount ${amount} has been made to account ${toAccount}.\n\nIf you did not authorize this transaction, please contact our support team immediately.\n\nBest regards,\nBank Ledger Team`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333;">Transaction Alert</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>A transaction of amount <strong>${amount}</strong> has been made to account <strong>${toAccount}</strong>.</p>
      <p>If you did not authorize this transaction, please contact our support team immediately.</p>
      <p style="margin-top: 30px; color: #666;">
        Best regards,<br/>
        <strong>Bank Ledger Team</strong>
      </p>
    </div>
  `;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failure Alert";
  const text = `Hello ${name},\n\nWe regret to inform you that a transaction of amount ${amount} to account ${toAccount} has failed.\n\nPlease check your account balance and try again. If you continue to experience issues, please contact our support team.\n\nBest regards,\nBank Ledger Team`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333;">Transaction Failure Alert</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>We regret to inform you that a transaction of amount <strong>${amount}</strong> to account <strong>${toAccount}</strong> has failed.</p>
      <p>Please check your account balance and try again. If you continue to experience issues, please contact our support team.</p>
      <p style="margin-top: 30px; color: #666;">
        Best regards,<br/>
        <strong>Bank Ledger Team</strong>
      </p>
    </div>
  `;

  await sendEmail(userEmail, subject, text, html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};
