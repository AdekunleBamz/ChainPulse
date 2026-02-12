'use client';

import { useState } from 'react';
import { Wallet, Zap, Clock, Send, DollarSign } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function MicroPayments() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse MicroPayments', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const sendMicroPayment = async () => {
    if (!walletConnected || !recipient || !amount) return;
    setLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'micro-payments',
        functionName: 'send-payment',
        functionArgs: [stringCV(recipient), uintCV(parseFloat(amount) * 1000000)],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Payment sent: ${data.txId.slice(0, 8)}...`);
          setLoading(false);
        },
      });
    } catch { setLoading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-yellow-600/30 to-amber-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Micro Payments</h3>
            <p className="text-xs text-gray-400">Send instant payments</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <input type="text" placeholder="Recipient address" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white" />
            <input type="number" placeholder="Amount (STX)" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white" />
            <button onClick={sendMicroPayment} disabled={loading} className="w-full p-3 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-xl text-white font-semibold">
              {loading ? 'Sending...' : 'Send Payment'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
