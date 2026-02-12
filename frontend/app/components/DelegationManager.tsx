'use client';

import { useState } from 'react';
import { Wallet, Users, TrendingUp, Clock, Settings } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function DelegationManager() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [delegations, setDelegations] = useState<any[]>([]);
  const [txLoading, setTxLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Delegation', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const delegateStx = async () => {
    if (!walletConnected) return;
    const amount = prompt('Enter amount to delegate (STX):');
    if (!amount) return;
    setTxLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'stacking',
        functionName: 'delegate-stx',
        functionArgs: [uintCV(parseFloat(amount) * 1000000), stringCV('SP000000000000000000001Q6VF78.stacking')],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Delegation submitted: ${data.txId.slice(0, 8)}...`);
          setTxLoading(false);
        },
        onCancel: () => setTxLoading(false),
      });
    } catch (error) {
      alert('Delegation failed');
      setTxLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-violet-600/30 to-purple-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Delegation Manager</h3>
            <p className="text-xs text-gray-400">Manage STX delegations</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-gray-400">Delegated</p>
                <p className="text-lg font-bold text-white">0 STX</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-gray-400">Pending</p>
                <p className="text-lg font-bold text-white">0 STX</p>
              </div>
            </div>

            <button onClick={delegateStx} disabled={txLoading} className="w-full p-3 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl text-white font-semibold">
              {txLoading ? 'Processing...' : 'Delegate STX'}
            </button>

            <button className="w-full p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
              <Settings className="w-4 h-4" />
              Manage Delegations
            </button>
          </>
        )}
      </div>
    </div>
  );
}
