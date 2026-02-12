'use client';

import { useState } from 'react';
import { Wallet, Users, Check, Clock, Plus, Trash2, Send } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV, listCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface MultiSigInfo {
  address: string;
  threshold: number;
  signers: string[];
  transactionCount: number;
}

export default function MultiSigWallet() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [multiSigs, setMultiSigs] = useState<MultiSigInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [txLoading, setTxLoading] = useState<string | null>(null);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse MultiSig', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const createMultiSig = async () => {
    if (!walletConnected) return;
    const signers = prompt('Enter signer addresses (comma separated):');
    const threshold = prompt('Enter threshold (number of signatures required):');
    if (!signers || !threshold) return;

    setTxLoading('create');
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'multisig',
        functionName: 'create-multisig',
        functionArgs: [
          listCV(signers.split(',').map(s => stringCV(s.trim()))),
          uintCV(parseInt(threshold))
        ],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Transaction submitted: ${data.txId.slice(0, 8)}...`);
          setTxLoading(null);
        },
        onCancel: () => setTxLoading(null),
      });
    } catch (error) {
      alert('Error creating multi-sig');
      setTxLoading(null);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-amber-600/30 to-orange-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Multi-Sig Wallet</h3>
            <p className="text-xs text-gray-400">Manage shared wallets</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <button onClick={createMultiSig} disabled={txLoading !== null} className="w-full p-3 bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" />
              Create Multi-Sig Wallet
            </button>

            {multiSigs.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No multi-sig wallets found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {multiSigs.map((ms, i) => (
                  <div key={i} className="p-3 bg-white/5 border border-white/10 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-mono text-sm">{ms.address.slice(0, 10)}...</span>
                      <span className="text-xs text-amber-400">{ms.threshold}/{ms.signers.length} signatures</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 p-2 bg-white/10 rounded-lg text-xs text-gray-300 flex items-center justify-center gap-1">
                        <Send className="w-3 h-3" /> Send
                      </button>
                      <button className="flex-1 p-2 bg-white/10 rounded-lg text-xs text-gray-300 flex items-center justify-center gap-1">
                        <Check className="w-3 h-3" /> Sign
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
