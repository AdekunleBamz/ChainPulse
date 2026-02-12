'use client';

import { useState } from 'react';
import { Wallet, ArrowRight, RefreshCw, DollarSign } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { AnchorMode, PostConditionMode, uintCV, stringCV } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

interface Token {
  symbol: string;
  name: string;
  contract: string;
  decimals: number;
}

const TOKENS: Token[] = [
  { symbol: 'STX', name: 'Stacks', contract: '', decimals: 6 },
  { symbol: 'sBTC', name: 'sBTC', contract: 'SP3DX3H4FEYZPY306ZHD4CZW3GDPMJNDZ5ZMX20HF.sbtc', decimals: 8 },
  { symbol: 'ALEX', name: 'ALEX', contract: 'SP125J1ADVYWGWB9QRCGVMEB4Z6BR6JUW5SYPAG3HF.alex', decimals: 6 },
];

export default function TokenSwap() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [fromToken, setFromToken] = useState(TOKENS[0]);
  const [toToken, setToToken] = useState(TOKENS[1]);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [slippage, setSlippage] = useState('1');

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse Swap', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const getEstimatedOutput = async () => {
    if (!fromAmount) return;
    setLoading(true);
    setTimeout(() => {
      setToAmount((parseFloat(fromAmount) * 0.95).toFixed(6));
      setLoading(false);
    }, 500);
  };

  const executeSwap = async () => {
    if (!walletConnected || !fromAmount || !toAmount) return;
    setTxLoading(true);
    try {
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall({
        contractAddress: fromToken.contract?.split('.')[0] || '',
        contractName: fromToken.contract?.split('.')[1] || 'token',
        functionName: 'swap',
        functionArgs: [uintCV(parseFloat(fromAmount) * 1000000), stringCV(toToken.contract)],
        network: 'mainnet',
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          alert(`Swap submitted: ${data.txId.slice(0, 8)}...`);
          setTxLoading(false);
        },
        onCancel: () => setTxLoading(false),
      });
    } catch (error) {
      alert('Swap failed');
      setTxLoading(false);
    }
  };

  const swapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-green-600/30 to-emerald-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <RefreshCw className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Token Swap</h3>
            <p className="text-xs text-gray-400">Swap tokens on Stacks</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 bg-white/5 rounded-xl space-y-3">
              <label className="text-xs text-gray-400">From</label>
              <div className="flex gap-2">
                <input type="number" value={fromAmount} onChange={(e) => setFromAmount(e.target.value)} placeholder="0.00" className="flex-1 bg-transparent text-white text-xl font-bold outline-none" />
                <select value={fromToken.symbol} onChange={(e) => setFromToken(TOKENS.find(t => t.symbol === e.target.value) || TOKENS[0])} className="bg-white/10 text-white rounded-lg px-3 py-2">
                  {TOKENS.map(t => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
                </select>
              </div>
            </div>

            <button onClick={swapTokens} className="w-full p-2 bg-white/10 rounded-lg flex items-center justify-center">
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </button>

            <div className="p-4 bg-white/5 rounded-xl space-y-3">
              <label className="text-xs text-gray-400">To</label>
              <div className="flex gap-2">
                <input type="number" value={toAmount} placeholder="0.00" readOnly className="flex-1 bg-transparent text-white text-xl font-bold outline-none" />
                <select value={toToken.symbol} onChange={(e) => setToToken(TOKENS.find(t => t.symbol === e.target.value) || TOKENS[1])} className="bg-white/10 text-white rounded-lg px-3 py-2">
                  {TOKENS.map(t => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
                </select>
              </div>
            </div>

            <button onClick={getEstimatedOutput} disabled={!fromAmount} className="w-full p-2 bg-white/10 rounded-lg text-sm text-gray-300">
              {loading ? 'Calculating...' : 'Get Quote'}
            </button>

            <button onClick={executeSwap} disabled={!fromAmount || !toAmount || txLoading} className="w-full p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl text-white font-semibold">
              {txLoading ? 'Processing...' : 'Swap'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
