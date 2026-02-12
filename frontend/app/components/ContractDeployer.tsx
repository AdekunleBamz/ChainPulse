'use client';

import { useState } from 'react';
import { Wallet, Code, Upload, FileCode, Settings, Check } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, bufferCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function ContractDeployer() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [contractName, setContractName] = useState('');
  const [sourceCode, setSourceCode] = useState('');
  const [loading, setLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Deployer', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const deployContract = async () => {
    if (!walletConnected || !contractName || !sourceCode) return;
    setLoading(true);
    setTimeout(() => {
      alert('Contract deployment would be initiated here');
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-indigo-600/30 to-violet-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
            <Code className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Contract Deployer</h3>
            <p className="text-xs text-gray-400">Deploy Clarity contracts</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <input type="text" placeholder="Contract name" value={contractName} onChange={(e) => setContractName(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white" />
            <textarea placeholder="Clarity source code..." value={sourceCode} onChange={(e) => setSourceCode(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-sm h-32" />
            <button onClick={deployContract} disabled={loading || !contractName || !sourceCode} className="w-full p-3 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              {loading ? 'Deploying...' : <><Upload className="w-5 h-5" /> Deploy Contract</>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
