'use client';

import { useState } from 'react';
import { Wallet, Droplet, RefreshCw, CheckCircle } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function TestnetFaucet() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [txId, setTxId] = useState<string | null>(null);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Faucet', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const claimTokens = async () => {
    if (!walletConnected) return;
    setLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'ST000000000000000000002AMW42H',
        contractName: 'faucet',
        functionName: 'claim',
        functionArgs: [uintCV(1000000)],
        network: 'testnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          setTxId(data.txId);
          setClaimed(true);
          setLoading(false);
        },
      });
    } catch { setLoading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-cyan-600/30 to-teal-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-lg flex items-center justify-center">
            <Droplet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Testnet Faucet</h3>
            <p className="text-xs text-gray-400">Get testnet STX tokens</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : claimed ? (
          <div className="text-center py-6">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
            <p className="text-green-400 font-semibold">Tokens claimed!</p>
            <p className="text-xs text-gray-400 mt-2">TX: {txId?.slice(0, 12)}...</p>
          </div>
        ) : (
          <>
            <p className="text-gray-400 text-sm text-center">Receive 1000 STX on testnet for development</p>
            <button onClick={claimTokens} disabled={loading} className="w-full p-3 bg-gradient-to-r from-cyan-600 to-teal-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Droplet className="w-5 h-5" />}
              {loading ? 'Claiming...' : 'Claim 1000 STX'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
