'use client';

import { useState } from 'react';
import { Wallet, Layers, Send, Check, Plus, Trash2 } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV, listCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface BatchTx { recipient: string; amount: string; memo: string }

export default function BatchTransactions() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [transactions, setTransactions] = useState<BatchTx[]>([{ recipient: '', amount: '', memo: '' }]);
  const [loading, setLoading] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Batch', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => setWalletConnected(true),
      userSession,
    });
  };

  const addTransaction = () => setTransactions([...transactions, { recipient: '', amount: '', memo: '' }]);
  const removeTransaction = (i: number) => setTransactions(transactions.filter((_, idx) => idx !== i));
  const updateTransaction = (i: number, field: keyof BatchTx, value: string) => {
    const updated = [...transactions];
    updated[i] = { ...updated[i], [field]: value };
    setTransactions(updated);
  };

  const executeBatch = async () => {
    if (!walletConnected) return;
    setLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'batch',
        functionName: 'execute-batch',
        functionArgs: [listCV(transactions.map(t => stringCV(JSON.stringify(t))))],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Batch executed: ${data.txId.slice(0, 8)}...`);
          setLoading(false);
        },
      });
    } catch { setLoading(false); }
  };

  const totalAmount = transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-slate-600/30 to-gray-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-500 to-gray-600 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Batch Transactions</h3>
            <p className="text-xs text-gray-400">Send multiple transactions</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-slate-600 to-gray-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            {transactions.map((tx, i) => (
              <div key={i} className="p-3 bg-white/5 rounded-xl space-y-2">
                <input type="text" placeholder="Recipient" value={tx.recipient} onChange={(e) => updateTransaction(i, 'recipient', e.target.value)} className="w-full p-2 bg-white/10 rounded-lg text-white" />
                <input type="number" placeholder="Amount" value={tx.amount} onChange={(e) => updateTransaction(i, 'amount', e.target.value)} className="w-full p-2 bg-white/10 rounded-lg text-white" />
                {transactions.length > 1 && <button onClick={() => removeTransaction(i)} className="p-2 bg-red-500/20 rounded-lg text-red-400"><Trash2 className="w-4 h-4" /></button>}
              </div>
            ))}
            <button onClick={addTransaction} className="w-full p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Add Transaction
            </button>
            <div className="p-3 bg-white/5 rounded-xl">
              <p className="text-gray-400 text-sm">Total: <span className="text-white font-bold">{totalAmount.toFixed(6)} STX</span></p>
            </div>
            <button onClick={executeBatch} disabled={loading || totalAmount === 0} className="w-full p-3 bg-gradient-to-r from-slate-600 to-gray-600 rounded-xl text-white font-semibold">
              {loading ? 'Executing...' : 'Execute Batch'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
