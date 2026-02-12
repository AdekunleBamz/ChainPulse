'use client';

import { useState } from 'react';
import { Wallet, Key, Download, Upload, Copy, Check, Shield, AlertTriangle } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function WalletBackup() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [backupPhrase, setBackupPhrase] = useState('');
  const [copied, setCopied] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Backup', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        setWalletConnected(true);
        setBackupPhrase('example seed phrase would appear here');
      },
      userSession,
    });
  };

  const copyPhrase = () => {
    navigator.clipboard.writeText(backupPhrase);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify({ timestamp: new Date().toISOString(), backup: backupPhrase })], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chainpulse-backup.json';
    a.click();
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-slate-600/30 to-gray-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-500 to-gray-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Wallet Backup</h3>
            <p className="text-xs text-gray-400">Secure your wallet</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-slate-600 to-gray-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect to Backup
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-yellow-400 text-sm font-medium">Never share your seed phrase</p>
                <p className="text-gray-400 text-xs mt-1">Anyone with this phrase can access your funds</p>
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
              <label className="text-gray-400 text-sm block mb-2">Backup Phrase</label>
              <div className="p-3 bg-gray-900/50 rounded-lg font-mono text-sm text-white break-all">
                {backupPhrase}
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={copyPhrase} className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={downloadBackup} className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>

            <button className="w-full p-3 bg-slate-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              <Upload className="w-5 h-5" />
              Restore from Backup
            </button>
          </>
        )}
      </div>
    </div>
  );
}
