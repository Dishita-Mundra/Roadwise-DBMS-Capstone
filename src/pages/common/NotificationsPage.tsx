import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { Bell, CheckCheck, FileText, CreditCard, Scale, AlertTriangle, ArrowRight } from 'lucide-react';
import { AppNotification } from '../../types';

export const NotificationsPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useRoadWise();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filtered = notifications.filter(n => (filter === 'unread' ? !n.read : true));

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'challan_new':
        return <FileText className="w-4 h-4 text-rose-500" />;
      case 'payment_success':
        return <CreditCard className="w-4 h-4 text-emerald-500" />;
      case 'appeal_submitted':
      case 'appeal_updated':
        return <Scale className="w-4 h-4 text-indigo-500" />;
      case 'license_expiry':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
            ALERT & EVENT DISPATCHER
          </span>
          <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight mt-0.5">
            Notification Center
          </h2>
          <p className="text-xs text-slate-500">
            Real-time compliance alerts, newly issued challans, payment confirmations, and appeal decision status updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-[#F8F7FC] p-1 rounded-xl border border-slate-200 text-xs font-semibold flex items-center">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === 'all' ? 'bg-[#252642] text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === 'unread' ? 'bg-[#252642] text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Unread ({notifications.filter(n => !n.read).length})
            </button>
          </div>

          <button
            onClick={markAllNotificationsRead}
            className="px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#252642] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5 text-[#A99AE8]" />
            <span>Mark All Read</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(notif => (
          <div
            key={notif.id}
            onClick={() => {
              markNotificationRead(notif.id);
              if (notif.link) onNavigate(notif.link.replace('/', ''));
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              !notif.read
                ? 'bg-white border-[#A99AE8]/60 shadow-xs'
                : 'bg-white/80 border-slate-200/80 hover:bg-white'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                {getIcon(notif.type)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className={`text-xs font-bold ${!notif.read ? 'text-[#252642]' : 'text-slate-700'}`}>
                    {notif.title}
                  </h4>
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                <span className="font-mono text-[10px] text-slate-400 block pt-0.5">{notif.timestamp}</span>
              </div>
            </div>

            {notif.link && (
              <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 hover:text-[#252642] shrink-0 mt-1">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
