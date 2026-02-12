'use client';

import { useState } from 'react';
import { Wallet, Gift, Check, Clock } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Airdrop { id: string; name: string; amount: string; status: 'available' | 'claimed' | 'pending'; deadline: string; token: string }

export default function AirdropClaim() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [airdrops] = useState<Airdrop[]>([
    { id: '1', name: 'Community Airdrop', amount: '1000', status: 'available', deadline: '2024-03-01', token: 'CPX' },
    { id: '2', name: 'Early Supporter', amount: '500', status: 'claimed', deadline: '2024-01-01', token: 'CPX' },
  ]);
  const [loading, setLoading] = useState<string | null>(null);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Airdrops', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const claimAirdrop = async (id: string) => {
    if (!walletConnected) return;
    setLoading(id);
    setTimeout(() => {
      setLoading(null);
    }, 2000);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-green-600/30 to-emerald-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Airdrops</h3>
            <p className="text-xs text-gray-400">Claim your tokens</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          airdrops.map(airdrop => (
            <div key={airdrop.id} className="p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">{airdrop.name}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${airdrop.status === 'available' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                  {airdrop.status}
                </span>
              </div>
              <p className="text-sm text-gray-400">{airdrop.amount} {airdrop.token}</p>
              {airdrop.status === 'available' && (
                <button onClick={() => claimAirdrop(airdrop.id)} disabled={loading !== null} className="w-full mt-3 p-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg text-sm text-white font-medium">
                  {loading === airdrop.id ? 'Claiming...' : 'Claim Airdrop'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
