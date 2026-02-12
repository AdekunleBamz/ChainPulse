'use client';

import { useState } from 'react';
import { Wallet, ArrowLeftRight, Globe, Clock, Check } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function BridgeInterface() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [fromChain, setFromChain] = useState('stacks');
  const [toChain, setToChain] = useState('bitcoin');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Bridge', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const initiateBridge = async () => {
    if (!walletConnected || !amount) return;
    setLoading(true);
    setTimeout(() => {
      alert('Bridge transaction initiated!');
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-orange-600/30 to-red-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Cross-Chain Bridge</h3>
            <p className="text-xs text-gray-400">Bridge assets between chains</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <select value={fromChain} onChange={(e) => setFromChain(e.target.value)} className="flex-1 p-3 bg-white/10 rounded-xl text-white">
                <option value="stacks">Stacks</option>
                <option value="bitcoin">Bitcoin</option>
                <option value="ethereum">Ethereum</option>
              </select>
              <button className="p-3 bg-white/10 rounded-xl"><ArrowLeftRight className="w-5 h-5 text-white" /></button>
              <select value={toChain} onChange={(e) => setToChain(e.target.value)} className="flex-1 p-3 bg-white/10 rounded-xl text-white">
                <option value="bitcoin">Bitcoin</option>
                <option value="stacks">Stacks</option>
                <option value="ethereum">Ethereum</option>
              </select>
            </div>
            <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white" />
            <button onClick={initiateBridge} disabled={loading} className="w-full p-3 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl text-white font-semibold">
              {loading ? 'Processing...' : 'Bridge Assets'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
