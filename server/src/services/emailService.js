import nodemailer from "nodemailer";

const createTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP email credentials are missing.");
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE !== "false",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendCampaignEmail = async ({
  recipient,
  subject,
  html,
  attachment,
}) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: recipient,
    subject,
    html,
  };

  if (attachment?.path) {
    mailOptions.attachments = [
      {
        filename: attachment.filename,
        path: attachment.path,
        contentType: "application/pdf",
      },
    ];
  }

  return transporter.sendMail(mailOptions);
};
