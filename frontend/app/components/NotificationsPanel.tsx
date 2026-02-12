'use client';

import { useState } from 'react';
import { Bell, Check, Trash2, Settings, Wallet } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Notification { id: string; type: 'tx' | 'reward' | 'system'; title: string; message: string; read: boolean; time: string }

export default function NotificationsPanel() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', type: 'tx', title: 'Transaction Confirmed', message: 'Your pulse was recorded', read: false, time: '2 min ago' },
    { id: '2', type: 'reward', title: 'Points Earned', message: '+10 points for activity', read: false, time: '5 min ago' },
    { id: '3', type: 'system', title: 'Chainhook Active', message: '9 chainhooks monitoring', read: true, time: '1 hour ago' },
  ]);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const markAllRead = () => setNotifications(notifications.map(n => ({ ...n, read: true })));
  const clearAll = () => setNotifications([]);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-rose-600/30 to-pink-600/30 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">Notifications</h3>
              <p className="text-xs text-gray-400">{notifications.filter(n => !n.read).length} unread</p>
            </div>
          </div>
          <button className="p-2 bg-white/10 rounded-lg"><Settings className="w-4 h-4 text-white" /></button>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-center text-gray-400 py-6">No notifications</p>
        ) : (
          <>
            {notifications.map(n => (
              <div key={n.id} className={`p-3 rounded-xl ${n.read ? 'bg-white/5' : 'bg-white/10 border border-rose-500/30'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`font-medium ${n.read ? 'text-gray-400' : 'text-white'}`}>{n.title}</p>
                    <p className="text-xs text-gray-500">{n.message}</p>
                  </div>
                  <span className="text-xs text-gray-500">{n.time}</span>
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <button onClick={markAllRead} className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300">Mark all read</button>
              <button onClick={clearAll} className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300">Clear all</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
