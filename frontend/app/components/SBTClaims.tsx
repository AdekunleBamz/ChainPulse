'use client';

import { useState } from 'react';
import { Wallet, Award, Check, Star, Medal } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface SBT { id: number; name: string; description: string; claimed: boolean; rarity: string }

export default function SBTClaims() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [sbts, setSBTs] = useState<SBT[]>([
    { id: 1, name: 'Early Adopter', description: 'First 1000 users', claimed: false, rarity: 'legendary' },
    { id: 2, name: 'Stacking Pro', description: 'Stacked 1000+ STX', claimed: true, rarity: 'rare' },
    { id: 3, name: 'Community Builder', description: 'Referred 10 users', claimed: false, rarity: 'rare' },
  ]);
  const [loading, setLoading] = useState<string | null>(null);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse SBT', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const claimSBT = async (id: number) => {
    if (!walletConnected) return;
    setLoading(String(id));
    setTimeout(() => {
      setSBTs(sbts.map(s => s.id === id ? { ...s, claimed: true } : s));
      setLoading(null);
    }, 1500);
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 to-orange-500';
      case 'rare': return 'from-purple-500 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-amber-600/30 to-yellow-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-lg flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Soulbound Tokens</h3>
            <p className="text-xs text-gray-400">Claim your SBTs</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-yellow-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          sbts.map(sbt => (
            <div key={sbt.id} className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getRarityColor(sbt.rarity)} flex items-center justify-center`}>
                <Star className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">{sbt.name}</p>
                <p className="text-xs text-gray-400">{sbt.description}</p>
              </div>
              {sbt.claimed ? (
                <div className="p-2 bg-green-500/20 rounded-lg"><Check className="w-5 h-5 text-green-400" /></div>
              ) : (
                <button onClick={() => claimSBT(sbt.id)} disabled={loading !== null} className="px-4 py-2 bg-gradient-to-r from-amber-600 to-yellow-600 rounded-lg text-sm text-white font-medium">
                  {loading === String(sbt.id) ? 'Claiming...' : 'Claim'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
