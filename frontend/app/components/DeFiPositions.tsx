'use client';

import { useState } from 'react';
import { Wallet, TrendingUp, DollarSign, PieChart, Percent, ArrowUpRight } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Position { protocol: string; type: string; deposited: number; value: number; apy: number; pnl: number }

export default function DeFiPositions() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [positions] = useState<Position[]>([
    { protocol: 'ALEX', type: 'Lending', deposited: 1000, value: 1050, apy: 8.5, pnl: 5.2 },
    { protocol: 'Arkadiko', type: 'Farm', deposited: 500, value: 520, apy: 12.3, pnl: 4.1 },
    { protocol: 'Stackswap', type: 'LP', deposited: 250, value: 275, apy: 15.7, pnl: 10.5 },
  ]);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse DeFi', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const totalValue = positions.reduce((sum, p) => sum + p.value, 0);
  const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-purple-600/30 to-pink-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
            <PieChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">DeFi Positions</h3>
            <p className="text-xs text-gray-400">Track your positions</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-gray-400 text-xs">Total Value</p>
                <p className="text-xl font-bold text-white">${totalValue.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-gray-400 text-xs">Total P&L</p>
                <p className="text-xl font-bold text-green-400">+${totalPnl.toFixed(2)}</p>
              </div>
            </div>

            {positions.map((p, i) => (
              <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">{p.protocol}</p>
                      <p className="text-xs text-gray-400">{p.type}</p>
                    </div>
                  </div>
                  <span className="text-green-400 text-sm">{p.apy}% APY</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-400">Deposited</p>
                    <p className="text-white">${p.deposited.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Value</p>
                    <p className="text-white">${p.value.toLocaleString()}</p>
                  </div>
                </div>
                <button className="w-full mt-3 p-2 bg-purple-600 rounded-lg text-sm text-white flex items-center justify-center gap-1">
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
