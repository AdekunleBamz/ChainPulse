'use client';

import { useState } from 'react';
import { Wallet, Heart, Send, DollarSign, Coffee } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

export default function TipJar() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [tipType, setTipType] = useState('custom');
  const [loading, setLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Tips', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const sendTip = async () => {
    if (!walletConnected || !recipient || !amount) return;
    setLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'tip-jar',
        functionName: 'send-tip',
        functionArgs: [stringCV(recipient), uintCV(parseFloat(amount) * 1000000)],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Tip sent! TX: ${data.txId.slice(0, 8)}...`);
          setLoading(false);
        },
      });
    } catch { setLoading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-rose-600/30 to-pink-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Tip Jar</h3>
            <p className="text-xs text-gray-400">Support creators</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2 justify-center">
              {['☕', '🚀', '💜', '🔥'].map(emoji => (
                <button key={emoji} onClick={() => setTipType(emoji)} className={`p-3 rounded-xl text-xl ${tipType === emoji ? 'bg-rose-600' : 'bg-white/10'}`}>
                  {emoji}
                </button>
              ))}
            </div>
            <input type="text" placeholder="Recipient address" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white" />
            <div className="relative">
              <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 pl-10 bg-white/10 border border-white/20 rounded-xl text-white" />
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
            <button onClick={sendTip} disabled={loading} className="w-full p-3 bg-gradient-to-r from-rose-600 to-pink-600 rounded-xl text-white font-semibold flex items-center justify-center gap-2">
              <Send className="w-5 h-5" />
              {loading ? 'Sending...' : 'Send Tip'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
