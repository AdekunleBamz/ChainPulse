'use client';

import { useState } from 'react';
import { Wallet, Globe, Layers, ArrowRight, Check } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Chain { id: string; name: string; icon: string; connected: boolean; balance: string }

export default function MultiChainSupport() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [selectedChain, setSelectedChain] = useState('stacks');
  const [chains] = useState<Chain[]>([
    { id: 'stacks', name: 'Stacks', icon: '🟣', connected: true, balance: '1,250 STX' },
    { id: 'bitcoin', name: 'Bitcoin', icon: '🟠', connected: false, balance: '0.05 BTC' },
    { id: 'ethereum', name: 'Ethereum', icon: '🔵', connected: false, balance: '0.5 ETH' },
    { id: 'base', name: 'Base', icon: '🟦', connected: true, balance: '250 USDC' },
  ]);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse MultiChain', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const connectChain = (chainId: string) => {
    alert(`Would connect to ${chainId} wallet`);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Multi-Chain</h3>
            <p className="text-xs text-gray-400">Manage multiple chains</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-xl">
              <p className="text-gray-400 text-sm mb-2">Selected Chain</p>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{chains.find(c => c.id === selectedChain)?.icon}</span>
                <span className="text-white font-bold text-lg">{chains.find(c => c.id === selectedChain)?.name}</span>
              </div>
            </div>

            <div className="space-y-2">
              {chains.map(chain => (
                <div key={chain.id} className={`p-4 border rounded-xl flex items-center justify-between ${chain.connected ? 'border-green-500/30 bg-green-500/5' : 'border-white/10'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{chain.icon}</span>
                    <div>
                      <p className="text-white font-medium">{chain.name}</p>
                      <p className="text-xs text-gray-400">{chain.balance}</p>
                    </div>
                  </div>
                  {chain.connected ? (
                    <div className="flex items-center gap-2 text-green-400">
                      <Check className="w-5 h-5" />
                      <span className="text-sm">Connected</span>
                    </div>
                  ) : (
                    <button onClick={() => connectChain(chain.id)} className="px-4 py-2 bg-white/10 rounded-lg text-sm text-white hover:bg-white/20">
                      Connect
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button className="w-full p-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              <Globe className="w-5 h-5" />
              Switch Chain
            </button>
          </>
        )}
      </div>
    </div>
  );
}
