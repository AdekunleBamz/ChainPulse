'use client';

import { useState } from 'react';
import { Wallet, TrendingUp, DollarSign, ClockRight, ArrowUp } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Derivative { name: string; apy: number; tvl: string; staked: number; value: number }

export default function StakingDerivatives() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [derivatives] = useState<Derivative[]>([
    { name: 'sSTX', apy: 8.5, tvl: '$2.5M', staked: 1000, value: 1100 },
    { name: 'aSTX', apy: 10.2, tvl: '$1.8M', staked: 500, value: 560 },
    { name: 'pSTX', apy: 12.5, tvl: '$900K', staked: 250, value: 290 },
  ]);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Staking', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const totalValue = derivatives.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Staking Derivatives</h3>
            <p className="text-xs text-gray-400">Liquid staking positions</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-xl">
              <p className="text-gray-400 text-sm">Total Value Locked</p>
              <p className="text-2xl font-bold text-white">${totalValue.toLocaleString()}</p>
              <p className="text-xs text-green-400">+${(totalValue * 0.08).toFixed(2)} earned</p>
            </div>

            {derivatives.map((d, i) => (
              <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold">{d.name}</span>
                  <span className="text-green-400 text-sm">{d.apy}% APY</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-400">Staked</p>
                    <p className="text-white">{d.staked.toLocaleString()} STX</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Value</p>
                    <p className="text-white">${d.value.toLocaleString()}</p>
                  </div>
                </div>
                <button className="w-full mt-3 p-2 bg-blue-600 rounded-lg text-sm text-white flex items-center justify-center gap-1">
                  <ArrowUpRight className="w-4 h-4" /> Manage
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
