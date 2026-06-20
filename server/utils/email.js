const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const host = process.env.SMTP_HOST || 'smtp.ethereal.email';
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';

  // If credentials are not present, log the email to standard out for development
  if (!user || !pass) {
    console.log('\n===== DEVELOPMENT EMAIL LOG =====');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Content:\n${options.message}`);
    console.log('=================================\n');
    return { mock: true, messageId: 'mock-id-12345' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  const message = {
    from: `${process.env.FROM_NAME || 'Code2Hire'} <${process.env.FROM_EMAIL || 'noreply@code2hire.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || options.message,
  };

  const info = await transporter.sendMail(message);
  console.log('Email sent: %s', info.messageId);
  return info;
};

module.exports = sendEmail;
