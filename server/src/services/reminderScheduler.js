import { env } from '../config/env.js';
import { DEMO_FARMING_TASKS, DEMO_USERS, logAgentExecution } from '../data/demoStore.js';
import { isBrevoConfigured, sendTaskReminderViaBrevo } from './brevoService.js';

let defaultReminderContact = {
  email: env.brevoSenderEmail || '',
  phone: '',
  farmerName: 'Farmer',
};

export function setDefaultReminderContact({ email, phone, farmerName }) {
  if (email && String(email).includes('@')) {
    defaultReminderContact.email = String(email).trim();
  }
  if (phone && String(phone).trim().length >= 8) {
    defaultReminderContact.phone = String(phone).trim();
  }
  if (farmerName && String(farmerName).trim()) {
    defaultReminderContact.farmerName = String(farmerName).trim();
  }
}

export function getDefaultReminderContact() {
  return { ...defaultReminderContact };
}

function getLocalDateAndTime() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    timeStr: `${hh}:${min}`,
  };
}

/**
 * Returns true when current local date & time has reached the task's scheduled dueDate + dueTime.
 */
function hasReachedScheduledTime(task) {
  if (!task?.dueDate) return false;
  const { dateStr, timeStr } = getLocalDateAndTime();

  if (dateStr > task.dueDate) {
    return true;
  }
  if (dateStr === task.dueDate) {
    const scheduledTime = task.dueTime || '00:00';
    return timeStr >= scheduledTime;
  }
  return false;
}

export async function processDueTaskReminders({ emailOverride, phoneOverride, farmerNameOverride } = {}) {
  if (!isBrevoConfigured()) {
    return {
      ok: false,
      brevoConfigured: false,
      processed: 0,
      error: 'BREVO_API_KEY is not configured in server/.env.',
    };
  }

  const dueTasks = DEMO_FARMING_TASKS.filter(
    (t) => !t.completed && !t.lastNotifiedAt && hasReachedScheduledTime(t)
  );

  const summary = [];
  for (const task of dueTasks) {
    const owner = DEMO_USERS.find((u) => u.id === task.userId) || DEMO_USERS[0];
    const fallbackOwnerEmail = owner?.email && !owner.email.endsWith('@krishisaarthi.in') ? owner.email : '';
    const email =
      task.notifyEmail || emailOverride || defaultReminderContact.email || fallbackOwnerEmail || env.brevoSenderEmail;
    const phone = task.notifyPhone || phoneOverride || defaultReminderContact.phone || owner?.phone;
    const farmerName = farmerNameOverride || defaultReminderContact.farmerName || owner?.fullName || 'Farmer';

    if (!email && !phone) {
      continue;
    }

    const res = await sendTaskReminderViaBrevo({ task, email, phone, farmerName });
    task.lastNotificationResult = res;
    if (res.ok) {
      task.lastNotifiedAt = new Date().toISOString();
    }
    summary.push({ taskId: task.id, title: task.title, email, phone, ...res });
  }

  if (summary.length > 0) {
    logAgentExecution({
      agentName: 'BrevoTaskReminderScheduler',
      status: summary.some((s) => s.ok) ? 'completed' : 'failed',
      durationMs: 0,
      summary: `Automatically sent ${summary.filter((s) => s.ok).length} scheduled reminder(s) at due date/time`,
      isDemo: false,
    });
  }

  return {
    ok: true,
    brevoConfigured: true,
    processed: summary.length,
    summary,
  };
}

let schedulerHandle = null;

export function startReminderScheduler() {
  if (schedulerHandle) return;
  // Check 3s after startup and then every 15s for exact date+time matches
  setTimeout(() => {
    if (isBrevoConfigured()) {
      processDueTaskReminders().catch((err) =>
        console.warn('Initial reminder scheduler error:', err?.message || err)
      );
    }
  }, 3000).unref?.();

  schedulerHandle = setInterval(() => {
    if (isBrevoConfigured()) {
      processDueTaskReminders().catch((err) =>
        console.warn('Reminder scheduler error:', err?.message || err)
      );
    }
  }, 15 * 1000);
  schedulerHandle.unref?.();
}
