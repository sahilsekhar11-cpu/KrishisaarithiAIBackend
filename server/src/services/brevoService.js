import { env } from '../config/env.js';

export function isBrevoConfigured() {
  return Boolean(env.brevoApiKey);
}

/**
 * Normalize Indian 10-digit or +91 phone numbers to E.164 format (+91XXXXXXXXXX).
 */
export function normalizePhoneE164(rawPhone) {
  const digits = String(rawPhone || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+')) return digits;
  const onlyDigits = digits.replace(/\D/g, '');
  if (onlyDigits.length === 10) return `+91${onlyDigits}`;
  if (onlyDigits.length === 12 && onlyDigits.startsWith('91')) return `+${onlyDigits}`;
  return `+${onlyDigits}`;
}

export async function sendBrevoEmail({ toEmail, toName = 'Farmer', subject, htmlContent, textContent }) {
  if (!env.brevoApiKey) {
    return {
      ok: false,
      isDemo: true,
      channel: 'email',
      error: 'BREVO_API_KEY is not configured in server/.env.',
    };
  }
  if (!toEmail || !toEmail.includes('@')) {
    return { ok: false, isDemo: false, channel: 'email', error: 'Valid recipient email is required.' };
  }

  const senderEmail = env.brevoSenderEmail || toEmail;
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': env.brevoApiKey,
    },
    body: JSON.stringify({
      sender: { name: env.brevoSenderName, email: senderEmail },
      to: [{ email: toEmail, name: toName }],
      subject,
      htmlContent,
      textContent,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      isDemo: false,
      channel: 'email',
      error: data.message || `Brevo Email API failed (${response.status}).`,
    };
  }

  return {
    ok: true,
    isDemo: false,
    channel: 'email',
    messageId: data.messageId || null,
  };
}

export async function sendBrevoSms({ toPhone, content }) {
  if (!env.brevoApiKey) {
    return {
      ok: false,
      isDemo: true,
      channel: 'sms',
      error: 'BREVO_API_KEY is not configured in server/.env.',
    };
  }

  const normalized = normalizePhoneE164(toPhone);
  if (!normalized || normalized.length < 10) {
    return { ok: false, isDemo: false, channel: 'sms', error: 'Valid phone number is required.' };
  }

  const response = await fetch('https://api.brevo.com/v3/transactionalSMS/sms', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': env.brevoApiKey,
    },
    body: JSON.stringify({
      sender: env.brevoSmsSender.slice(0, 11),
      recipient: normalized,
      content,
      type: 'transactional',
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      isDemo: false,
      channel: 'sms',
      error: data.message || `Brevo SMS API failed (${response.status}).`,
    };
  }

  return {
    ok: true,
    isDemo: false,
    channel: 'sms',
    messageId: data.messageId || data.reference || null,
  };
}

export async function sendTaskReminderViaBrevo({ task, email, phone, farmerName = 'Farmer' }) {
  const subject = `Krishi Saarthi Reminder: ${task.title} (Due ${task.dueDate})`;
  const textContent = `Namaste ${farmerName},\n\nFarming Reminder from Krishi Saarthi AI:\n- Task: ${task.title}\n- Crop: ${task.crop}\n- Category: ${task.category}\n- Due Date: ${task.dueDate}\n${task.notes ? `- Notes: ${task.notes}\n` : ''}\nWishing you a healthy harvest!`;
  const htmlContent = `
    <div style="font-family: sans-serif; color: #18251E; max-width: 560px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px;">
      <h2 style="color: #123D2B; margin-top: 0;">🌱 Krishi Saarthi Farming Reminder</h2>
      <p>Namaste <strong>${farmerName}</strong>,</p>
      <div style="background: #EAF5EC; padding: 14px; border-radius: 8px; margin: 12px 0;">
        <p style="margin: 4px 0;"><strong>Task:</strong> ${task.title}</p>
        <p style="margin: 4px 0;"><strong>Crop:</strong> ${task.crop} (${task.category})</p>
        <p style="margin: 4px 0;"><strong>Due Date:</strong> ${task.dueDate}</p>
        ${task.notes ? `<p style="margin: 4px 0;"><strong>Notes:</strong> ${task.notes}</p>` : ''}
      </div>
      <p style="font-size: 12px; color: #738078;">Sent automatically by Krishi Saarthi AI Farming Planner.</p>
    </div>
  `;
  const smsContent = `Krishi Saarthi: "${task.title}" (${task.crop}) is due on ${task.dueDate}.`;

  const results = {};
  if (email) {
    results.email = await sendBrevoEmail({ toEmail: email, toName: farmerName, subject, htmlContent, textContent });
  }
  if (phone) {
    results.sms = await sendBrevoSms({ toPhone: phone, content: smsContent });
  }

  const anySent = Boolean(results.email?.ok || results.sms?.ok);
  return {
    ok: anySent,
    brevoConfigured: isBrevoConfigured(),
    results,
  };
}
