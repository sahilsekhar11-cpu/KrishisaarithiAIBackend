import { Router } from 'express';
import { z } from 'zod';
import { DEMO_USERS, DEMO_FARMING_TASKS, activityLogs } from '../data/demoStore.js';
import { getIntegrationStatus } from '../config/env.js';
import {
  getSupabaseAdminClient,
  getSupabasePublicClient,
  isSupabaseConfigured,
  verifySupabaseToken,
} from '../services/supabaseService.js';
import { sendTaskReminderViaBrevo } from '../services/brevoService.js';
import {
  getDefaultReminderContact,
  processDueTaskReminders,
  setDefaultReminderContact,
} from '../services/reminderScheduler.js';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  emailOrPhone: z.string().trim().min(4).max(120),
  password: z.string().min(6).max(100).optional(),
  state: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  preferredLanguage: z.enum(['en', 'hi']).default('en'),
  mainCrop: z.string().trim().min(2).max(80),
  soilType: z.string().trim().min(2).max(80),
  landArea: z.string().trim().min(1).max(40),
  irrigationAvailability: z.string().trim().min(2).max(80),
});

router.post('/auth/demo-login', (req, res) => {
  const role = req.body?.role === 'admin' ? 'admin' : 'farmer';
  const user = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
  res.json({
    ok: true,
    isDemo: true,
    token: `demo-token-${user.role}`,
    user,
    notice: 'Signed in using Demo Mode. No OTP or external authentication was performed.',
  });
});

router.post('/auth/login', async (req, res) => {
  const email = String(req.body?.emailOrPhone || '').trim();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'Email/phone and password are required.' });
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabasePublicClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      return res.status(401).json({ ok: false, error: error?.message || 'Invalid credentials.' });
    }
    return res.json({
      ok: true,
      isDemo: false,
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.user_metadata?.fullName || 'Farmer',
        role: 'farmer',
        ...data.user.user_metadata,
      },
    });
  }

  const found = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.phone === email
  );
  const user = found || { ...DEMO_USERS[0], email };
  return res.json({
    ok: true,
    isDemo: true,
    token: `demo-token-${user.role}`,
    user,
    notice: 'Supabase is not configured — signed in via Demo Mode.',
  });
});

router.post('/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: 'Please fill all required farmer registration fields.',
      details: parsed.error.flatten(),
    });
  }

  const data = parsed.data;
  const newUser = {
    id: `farmer-${Date.now()}`,
    fullName: data.fullName,
    email: data.emailOrPhone.includes('@') ? data.emailOrPhone : '',
    phone: !data.emailOrPhone.includes('@') ? data.emailOrPhone : '',
    role: 'farmer', // Never trust role sent from frontend
    state: data.state,
    district: data.district,
    village: data.district,
    preferredLanguage: data.preferredLanguage,
    mainCrop: data.mainCrop,
    soilType: data.soilType,
    landArea: data.landArea,
    irrigationAvailability: data.irrigationAvailability,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && data.emailOrPhone.includes('@') && data.password) {
    const supabase = getSupabasePublicClient();
    const supaAdmin = getSupabaseAdminClient();
    let userId = null;
    let sessionToken = null;

    if (supaAdmin) {
      const { data: created, error: createErr } = await supaAdmin.auth.admin.createUser({
        email: data.emailOrPhone,
        password: data.password,
        email_confirm: true,
        user_metadata: newUser,
      });
      if (createErr) {
        return res.status(400).json({ ok: false, error: createErr.message });
      }
      userId = created.user?.id || null;
      const { data: signInData } = await supabase.auth.signInWithPassword({
        email: data.emailOrPhone,
        password: data.password,
      });
      sessionToken = signInData?.session?.access_token || null;
    } else {
      const { data: supaData, error } = await supabase.auth.signUp({
        email: data.emailOrPhone,
        password: data.password,
        options: { data: newUser },
      });
      if (error) {
        return res.status(400).json({ ok: false, error: error.message });
      }
      userId = supaData.user?.id || null;
      sessionToken = supaData.session?.access_token || null;
    }

    if (supaAdmin && userId) {
      try {
        await supaAdmin.from('farmer_profiles').upsert({
          id: userId,
          full_name: newUser.fullName,
          email: newUser.email,
          phone: newUser.phone,
          role: 'farmer',
          state: newUser.state,
          district: newUser.district,
          village: newUser.village,
          preferred_language: newUser.preferredLanguage,
          main_crop: newUser.mainCrop,
          soil_type: newUser.soilType,
          land_area: newUser.landArea,
          irrigation_availability: newUser.irrigationAvailability,
        });
      } catch (profileErr) {
        console.warn('farmer_profiles upsert skipped:', profileErr?.message);
      }
    }
    return res.status(201).json({
      ok: true,
      isDemo: false,
      token: sessionToken,
      user: { ...newUser, id: userId || newUser.id },
    });
  }

  DEMO_USERS.push(newUser);
  return res.status(201).json({
    ok: true,
    isDemo: true,
    token: 'demo-token-farmer',
    user: newUser,
    notice: 'Registered in Demo Mode.',
  });
});

router.get('/tasks', (_req, res) => {
  res.json({
    ok: true,
    isDemo: true,
    tasks: DEMO_FARMING_TASKS,
    automationContact: getDefaultReminderContact(),
  });
});

router.post('/tasks/automation-settings', async (req, res) => {
  const { email, phone, farmerName } = req.body || {};
  setDefaultReminderContact({ email, phone, farmerName });
  const runResult = await processDueTaskReminders({
    emailOverride: email,
    phoneOverride: phone,
    farmerNameOverride: farmerName,
  });
  return res.json({
    ok: true,
    automationContact: getDefaultReminderContact(),
    schedulerRun: runResult,
  });
});

router.post('/tasks', async (req, res) => {
  const { title, crop, dueDate, dueTime, category, priority, notes, notifyNow, notifyEmail, notifyPhone, farmerName } = req.body || {};
  if (!title || !dueDate) {
    return res.status(400).json({ ok: false, error: 'Task title and due date are required.' });
  }
  setDefaultReminderContact({ email: notifyEmail, phone: notifyPhone, farmerName });
  const task = {
    id: `task-${Date.now()}`,
    userId: 'demo-farmer-1',
    title: String(title).trim(),
    titleHi: String(title).trim(),
    crop: String(crop || 'General').trim(),
    dueDate: String(dueDate),
    dueTime: dueTime ? String(dueTime).trim() : '09:00',
    category: String(category || 'General'),
    priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
    completed: false,
    notes: String(notes || '').trim(),
    notifyEmail: notifyEmail ? String(notifyEmail).trim() : '',
    notifyPhone: notifyPhone ? String(notifyPhone).trim() : '',
    lastNotifiedAt: null,
  };
  DEMO_FARMING_TASKS.unshift(task);

  let notification = null;
  if (notifyNow && (task.notifyEmail || task.notifyPhone)) {
    notification = await sendTaskReminderViaBrevo({
      task,
      email: task.notifyEmail,
      phone: task.notifyPhone,
      farmerName: farmerName || 'Farmer',
    });
    if (notification.ok) {
      task.lastNotifiedAt = new Date().toISOString();
    }
  }

  return res.status(201).json({ ok: true, task, notification });
});

router.post('/tasks/notify-due', async (req, res) => {
  const { email, phone, farmerName } = req.body || {};
  const result = await processDueTaskReminders({
    emailOverride: email,
    phoneOverride: phone,
    farmerNameOverride: farmerName,
  });
  return res.status(result.brevoConfigured ? 200 : 400).json(result);
});

router.post('/tasks/:id/notify', async (req, res) => {
  const task = DEMO_FARMING_TASKS.find((t) => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ ok: false, error: 'Task not found.' });
  }
  const { email, phone, farmerName } = req.body || {};
  const targetEmail = email || task.notifyEmail;
  const targetPhone = phone || task.notifyPhone;
  if (!targetEmail && !targetPhone) {
    return res.status(400).json({ ok: false, error: 'Provide an email or phone number to send the reminder.' });
  }

  const notification = await sendTaskReminderViaBrevo({
    task,
    email: targetEmail,
    phone: targetPhone,
    farmerName: farmerName || 'Farmer',
  });
  if (notification.ok) {
    task.lastNotifiedAt = new Date().toISOString();
  }
  return res.status(notification.brevoConfigured ? (notification.ok ? 200 : 400) : 400).json({
    ...notification,
    task,
  });
});

router.patch('/tasks/:id', (req, res) => {
  const task = DEMO_FARMING_TASKS.find((t) => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ ok: false, error: 'Task not found.' });
  }
  if (typeof req.body?.completed === 'boolean') {
    task.completed = req.body.completed;
  }
  return res.json({ ok: true, task });
});

router.delete('/tasks/:id', (req, res) => {
  const idx = DEMO_FARMING_TASKS.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ ok: false, error: 'Task not found.' });
  }
  DEMO_FARMING_TASKS.splice(idx, 1);
  return res.json({ ok: true });
});

router.get('/admin/overview', async (req, res) => {
  // Server-side role check
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (isSupabaseConfigured()) {
    const user = await verifySupabaseToken(token);
    if (!user || user.app_metadata?.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'Admin access required.' });
    }
  } else if (token && token !== 'demo-token-admin') {
    return res.status(403).json({ ok: false, error: 'Admin role required.' });
  }

  return res.json({
    ok: true,
    integrations: getIntegrationStatus(),
    stats: {
      totalUsers: DEMO_USERS.length,
      totalTasks: DEMO_FARMING_TASKS.length,
      agentRunsRecorded: activityLogs.length,
    },
    users: DEMO_USERS.map(({ id, fullName, role, state, district, mainCrop, createdAt }) => ({
      id,
      fullName,
      role,
      state,
      district,
      mainCrop,
      createdAt,
    })),
    recentLogs: activityLogs.slice(0, 25),
  });
});

export default router;
