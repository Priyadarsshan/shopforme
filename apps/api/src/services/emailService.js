import nodemailer from "nodemailer";
import logger from "../config/logger.js";

const smtpConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

let transporter = null;
if (smtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export const isEmailConfigured = () => smtpConfigured;

/**
 * Sends an email if SMTP is configured. If not (local/dev, before deployment —
 * same pattern as Stripe test mode and local image storage in this project),
 * logs the email content instead and returns { sent: false } so callers can
 * decide whether to also expose the content directly (e.g. reset links) for testing.
 */
export const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    logger.info(`[email not configured] Would send to ${to}: "${subject}"`);
    return { sent: false };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"MyStore" <no-reply@mystore.com>`,
      to, subject, html,
    });
    return { sent: true };
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${err.message}`);
    return { sent: false };
  }
};
