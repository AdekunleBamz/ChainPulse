'use client';

import { useState } from 'react';
import { Wallet, Vote, Users, Clock, Check, X } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function DAOPanel() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [voting, setVoting] = useState<string | null>(null);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse DAO', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const castVote = async (proposalId: number, support: boolean) => {
    if (!walletConnected) return;
    setVoting(`${proposalId}-${support}`);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'dao',
        functionName: 'vote',
        functionArgs: [uintCV(proposalId), support ? uintCV(1) : uintCV(0)],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Vote submitted: ${data.txId.slice(0, 8)}...`);
          setVoting(null);
        },
      });
    } catch { setVoting(null); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-indigo-600/30 to-blue-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Vote className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">DAO Governance</h3>
            <p className="text-xs text-gray-400">Vote on proposals</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-gray-400 text-center">No active proposals</p>
            </div>
            <button className="w-full p-3 bg-indigo-600 rounded-xl text-white font-semibold">Create Proposal</button>
          </>
        )}
      </div>
    </div>
  );
}
