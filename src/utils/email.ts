import nodemailer from 'nodemailer';
import { env } from '../config/env';

const configured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transporter = configured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true',
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!transporter) throw new Error('SMTP is not configured');
  await transporter.sendMail({ from: env.MAIL_FROM, to, subject, html });
};