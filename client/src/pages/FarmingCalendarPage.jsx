import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, Plus, Trash2, CheckCircle2, Circle, Bell, Mail, Phone } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export function FarmingCalendarPage() {
  const { language, activeFarmer, integrations } = useApp();
  const now = new Date();
  const localDateDefault = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const plusTwoMin = new Date(now.getTime() + 2 * 60000);
  const localTimeDefault = `${String(plusTwoMin.getHours()).padStart(2, '0')}:${String(plusTwoMin.getMinutes()).padStart(2, '0')}`;

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [crop, setCrop] = useState(activeFarmer.mainCrop || 'Wheat');
  const [dueDate, setDueDate] = useState(localDateDefault);
  const [dueTime, setDueTime] = useState(localTimeDefault);
  const [category, setCategory] = useState('Irrigation');
  const [notifyEmail, setNotifyEmail] = useState(activeFarmer.email || '');
  const [notifyPhone, setNotifyPhone] = useState(activeFarmer.phone || '');
  const [notifyNow, setNotifyNow] = useState(false);
  const [sendingId, setSendingId] = useState(null);

  useEffect(() => {
    const fetchTasks = () => {
      api.getTasks()
        .then((res) => setTasks(res.tasks || []))
        .catch(() => {});
    };
    fetchTasks();
    const timer = setInterval(fetchTasks, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleSaveAutomationContact = async () => {
    if (!notifyEmail && !notifyPhone) {
      toast.error('Enter your Gmail or phone number first.');
      return;
    }
    try {
      const res = await api.saveAutomationContact({
        email: notifyEmail,
        phone: notifyPhone,
        farmerName: activeFarmer.fullName,
      });
      const sentCount = res.schedulerRun?.summary?.filter((s) => s.ok).length || 0;
      toast.success(
        sentCount > 0
          ? `Automation enabled & sent ${sentCount} upcoming reminder(s) to ${notifyEmail || notifyPhone}!`
          : 'Automation contact saved — upcoming tasks will be emailed automatically!'
      );
      const latest = await api.getTasks();
      setTasks(latest.tasks || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await api.createTask({
        title,
        crop,
        dueDate,
        dueTime,
        category,
        priority: 'medium',
        notifyNow,
        notifyEmail,
        notifyPhone,
        farmerName: activeFarmer.fullName,
      });
      setTasks((prev) => [res.task, ...prev]);
      setTitle('');

      if (res.notification) {
        if (res.notification.ok) {
          toast.success('Task added & Brevo Email/SMS reminder sent!');
        } else {
          toast('Task saved. ' + (res.notification.results?.email?.error || res.notification.results?.sms?.error || 'Add BREVO_API_KEY in server/.env to enable live Email/SMS.'));
        }
      } else {
        toast.success(`Task scheduled for ${dueDate} at ${dueTime} — Gmail will be sent automatically at that time!`);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendReminder = async (task) => {
    setSendingId(task.id);
    try {
      const res = await api.notifyTask(task.id, {
        email: notifyEmail,
        phone: notifyPhone,
        farmerName: activeFarmer.fullName,
      });
      setTasks((prev) => prev.map((x) => (x.id === task.id ? res.task : x)));
      toast.success('Brevo Email/SMS reminder sent!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingId(null);
    }
  };

  const handleSendAllDue = async () => {
    try {
      const res = await api.notifyDueTasks({
        email: notifyEmail,
        phone: notifyPhone,
        farmerName: activeFarmer.fullName,
      });
      toast.success(`Processed ${res.processed} due reminder(s) via Brevo!`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggle = async (t) => {
    try {
      const res = await api.toggleTask(t.id, !t.completed);
      setTasks((prev) => prev.map((x) => (x.id === t.id ? res.task : x)));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((x) => x.id !== id));
      toast.success('Task removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AppShell
      title={language === 'hi' ? 'खेती कैलेंडर और कार्य योजना' : 'Farming Calendar & Planner'}
      subtitle="Track irrigation, fertilizer, and crop inspections with automated Brevo Gmail & SMS alerts"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-4 ks-card p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#123D2B] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#237A4B]" /> Add Activity
            </h2>
            {integrations?.brevoConfigured ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF5EC] text-[#237A4B]">
                BREVO LIVE
              </span>
            ) : (
              <DemoBadge label="BREVO KEY NEEDED" />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Task Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Apply second irrigation"
              className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Crop</label>
            <input
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Due Time</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            >
              <option>Irrigation</option>
              <option>Fertilizer</option>
              <option>Crop Health</option>
              <option>Harvest</option>
              <option>Inspection</option>
            </select>
          </div>

          <div className="pt-2 border-t border-[#123D2B]/10 space-y-2.5">
            <div className="text-xs font-bold text-[#123D2B]">Brevo Notification Target</div>
            <div>
              <label className="block text-[11px] text-[#738078] mb-1">Farmer Gmail / Email</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#738078] absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.value)}
                  placeholder="farmer@gmail.com"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-[#738078] mb-1">Phone Number (SMS)</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#738078] absolute left-3 top-2.5" />
                <input
                  type="tel"
                  value={notifyPhone}
                  onChange={(e) => setNotifyPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#123D2B] cursor-pointer">
              <input
                type="checkbox"
                checked={notifyNow}
                onChange={(e) => setNotifyNow(e.target.checked)}
                className="accent-[#237A4B] w-4 h-4"
              />
              Auto-send Gmail & SMS reminder on save
            </label>
            <button
              type="button"
              onClick={handleSaveAutomationContact}
              className="w-full py-2 px-3 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold hover:bg-[#65B96E]/30 transition"
            >
              Enable Auto-Schedule for My Gmail & Phone
            </button>
          </div>

          <button type="submit" className="w-full ks-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Reminder
          </button>
        </form>

        <div className="lg:col-span-8 ks-card p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-bold text-[#123D2B]">Scheduled Farming Tasks ({tasks.length})</h2>
            <button
              type="button"
              onClick={handleSendAllDue}
              className="px-3.5 py-1.5 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold hover:bg-[#65B96E]/30 inline-flex items-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5 text-[#237A4B]" /> Send Due Reminders Now
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#738078]">No tasks scheduled yet.</div>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 flex items-start justify-between gap-3"
                >
                  <button
                    onClick={() => handleToggle(t)}
                    className="flex items-start gap-3 text-left flex-1"
                  >
                    {t.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#237A4B] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#738078] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className={`text-sm font-bold ${t.completed ? 'line-through text-[#738078]' : 'text-[#123D2B]'}`}>
                        {language === 'hi' ? t.titleHi || t.title : t.title}
                      </div>
                      <div className="text-xs text-[#738078]">
                        {t.crop} • {t.category} • Due: {t.dueDate} {t.dueTime ? `at ${t.dueTime}` : ''}
                        {t.lastNotifiedAt ? (
                          <span className="ml-2 text-[#237A4B] font-semibold">
                            • Sent automatically at {new Date(t.lastNotifiedAt).toLocaleTimeString()}
                          </span>
                        ) : (
                          !t.completed && (
                            <span className="ml-2 text-amber-700 font-medium">• Scheduled</span>
                          )
                        )}
                      </div>
                      {t.notes && <p className="text-xs text-[#738078] mt-1">{t.notes}</p>}
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={sendingId === t.id}
                      onClick={() => handleSendReminder(t)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-[#123D2B]/15 text-[11px] font-semibold text-[#123D2B] hover:bg-[#EAF5EC] inline-flex items-center gap-1"
                      title="Send Brevo Gmail & SMS reminder now"
                    >
                      <Bell className="w-3.5 h-3.5 text-[#237A4B]" />
                      {sendingId === t.id ? 'Sending...' : 'Notify'}
                    </button>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="p-1.5 text-[#738078] hover:text-red-600"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
