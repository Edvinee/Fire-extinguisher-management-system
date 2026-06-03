import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import api from '../api/client';

const TYPE_STYLES = {
  EXTINGUISHER_EXPIRED: 'bg-red-100 text-red-700',
  INSPECTION_OVERDUE: 'bg-red-100 text-red-700',
  INSPECTION_SCHEDULED: 'bg-blue-100 text-blue-700',
  INSPECTION_ASSIGNED: 'bg-blue-100 text-blue-700',
  MAINTENANCE_LOGGED: 'bg-amber-100 text-amber-700',
};

export default function Notifications() {
  const [items, setItems] = useState([]);

  const load = () => api.get('/notifications').then((r) => setItems(r.data.data));
  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    load();
  };

  const markAllRead = async () => {
    await api.post('/notifications/read-all').catch(() => {});
    load();
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-500">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button type="button" onClick={markAllRead}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 transition-colors">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Bell className="mx-auto h-12 w-12 text-slate-200" />
          <p className="mt-3 font-medium text-slate-500">No notifications</p>
          <p className="text-sm text-slate-400">Alerts about inspections, expirations, and maintenance will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <div key={n.id}
              className={`group rounded-xl border px-5 py-4 transition-all ${
                n.read
                  ? 'border-slate-200 bg-white'
                  : 'border-red-100 bg-red-50/50 shadow-sm'
              }`}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TYPE_STYLES[n.type] || 'bg-slate-100 text-slate-600'}`}>
                      {n.type.replace(/_/g, ' ')}
                    </span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-red-500" />}
                  </div>
                  <p className="mt-1.5 text-slate-800 leading-snug">{n.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.read && (
                  <button type="button" onClick={() => markRead(n.id)}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-600 transition-all"
                    title="Mark as read">
                    <CheckCheck className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
