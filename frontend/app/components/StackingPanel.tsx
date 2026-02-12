'use client';

import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, Clock, Calculator, ExternalLink, RefreshCw } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { 
  AnchorMode,
  PostConditionMode,
  uintCV,
  stringCV,
  makeStandardSTXPostCondition,
  FungibleConditionCode,
  callReadOnlyFunction,
  cvToJSON,
  StacksMainnet
} from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

// Stacking contract addresses
const STACKING_CONTRACT = 'SP000000000000000000001Q6VF78.stacking';
const STACKS_API = 'https://api.hiro.so';

interface StackingInfo {
  canStack: boolean;
  minimumAmount: number;
  cycleLength: number;
  rewardCycleLength: number;
  stackingDiscount: number;
}

interface UserStackingStatus {
  isStacking: boolean;
  lockPeriod: number;
  amount: number;
  cycleNumber: number;
  unbuntxIndex: number;
}

export default function StackingPanel() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [stackingInfo, setStackingInfo] = useState<StackingInfo | null>(null);
  const [userStatus, setUserStatus] = useState<UserStackingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [txLoading, setTxLoading] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [stackAmount, setStackAmount] = useState<string>('');

  useEffect(() => {
    if (userSession.isUserSignedIn()) {
      const userData = userSession.loadUserData();
      setWalletConnected(true);
      setUserAddress(userData.profile.stxAddress.mainnet);
    }
  }, []);

  useEffect(() => {
    if (walletConnected && userAddress) {
      fetchStackingData();
    }
  }, [walletConnected, userAddress]);

  const fetchStackingData = async () => {
    if (!userAddress) return;
    
    try {
      setLoading(true);
      const network = new StacksMainnet();
      
      // Get minimum stacking amount
      const minAmountResult = await callReadOnlyFunction({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'stacking',
        functionName: 'get-stacking-minimum',
        functionArgs: [],
        network
      });
      const minAmount = cvToJSON(minAmountResult).value / 1000000;

      // Get reward cycle length
      const cycleLengthResult = await callReadOnlyFunction({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'stacking',
        functionName: 'get-reward-cycle-length',
        functionArgs: [],
        network
      });
      const rewardCycleLength = cvToJSON(cycleLengthResult).value;
      
      setStackingInfo({
        canStack: true,
        minimumAmount: minAmount,
        cycleLength: 1,
        rewardCycleLength: rewardCycleLength,
        stackingDiscount: 0.01
      });

      setUserStatus({
        isStacking: false,
        lockPeriod: 0,
        amount: 0,
        cycleNumber: 0,
        unbuntxIndex: 0
      });

    } catch (error) {
      console.error('Error fetching stacking data:', error);
    } finally {
      setLoading(false);
    }
  };

  const connectWallet = () => {
    showConnect({
      appDetails: {
        name: 'ChainPulse Stacking',
        icon: 'https://chainpulse.app/icon.png',
      },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const delegateStack = async () => {
    if (!walletConnected || !userAddress) {
      alert('Please connect your wallet first');
      return;
    }

    const amountMicroSTX = parseFloat(stackAmount) * 1000000;
    if (!amountMicroSTX || amountMicroSTX < (stackingInfo?.minimumAmount || 50000000) * 1000000) {
      alert(`Minimum stacking amount is ${stackingInfo?.minimumAmount || 50} STX`);
      return;
    }

    setTxLoading('delegate');
    setTxStatus('Opening wallet...');

    try {
      const { openContractCall } = await import('@stacks/connect');
      
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'stacking',
        functionName: 'delegate-stx',
        functionArgs: [
          uintCV(amountMicroSTX),
          stringCV('SP000000000000000000001Q6VF78.stacking'),
        ],
        network: 'mainnet' as const,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        postConditions: [
          makeStandardSTXPostCondition(
            userAddress,
            FungibleConditionCode.LessEqual,
            amountMicroSTX
          )
        ],
        onFinish: (data: any) => {
          setTxStatus(`Submitted! TX: ${data.txId.slice(0, 8)}...`);
          setTimeout(() => {
            setTxStatus(null);
            setTxLoading(null);
          }, 3000);
        },
        onCancel: () => {
          setTxStatus(null);
          setTxLoading(null);
        },
      });
    } catch (error) {
      console.error('Delegate error:', error);
      setTxStatus('Error: ' + (error as Error).message);
      setTxLoading(null);
      setTimeout(() => setTxStatus(null), 5000);
    }
  };

  const initiateStacking = async () => {
    if (!walletConnected || !userAddress) {
      alert('Please connect your wallet first');
      return;
    }

    const amountMicroSTX = parseFloat(stackAmount) * 1000000;
    if (!amountMicroSTX) {
      alert('Please enter an amount');
      return;
    }

    setTxLoading('stack');
    setTxStatus('Opening wallet...');

    try {
      const { openContractCall } = await import('@stacks/connect');
      
      await openContractCall({
        contractAddress: 'SP000000000000000000001Q6VF78',
        contractName: 'stacking',
        functionName: 'stack-increase',
        functionArgs: [uintCV(amountMicroSTX)],
        network: 'mainnet' as const,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
        postConditions: [
          makeStandardSTXPostCondition(
            userAddress,
            FungibleConditionCode.LessEqual,
            amountMicroSTX
          )
        ],
        onFinish: (data: any) => {
          setTxStatus(`Submitted! TX: ${data.txId.slice(0, 8)}...`);
          setTimeout(() => {
            setTxStatus(null);
            setTxLoading(null);
          }, 3000);
        },
        onCancel: () => {
          setTxStatus(null);
          setTxLoading(null);
        },
      });
    } catch (error) {
      console.error('Stack error:', error);
      setTxStatus('Error: ' + (error as Error).message);
      setTxLoading(null);
      setTimeout(() => setTxStatus(null), 5000);
    }
  };

  if (!walletConnected) {
    return (
      <div className="p-6 bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-2xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Stacking Integration</h3>
          <p className="text-gray-400 mb-6">Earn rewards by stacking your STX. Connect your wallet to get started.</p>
          <button
            onClick={connectWallet}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-white hover:scale-105 transition-transform"
          >
            <Wallet className="w-5 h-5" />
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-purple-600/30 to-blue-600/30 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">Stacking</h3>
              <p className="text-xs text-gray-400">Earn ~8-12% APY</p>
            </div>
          </div>
          <button onClick={fetchStackingData} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all">
            <RefreshCw className={`w-4 h-4 text-gray-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {txStatus && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-2xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            {txStatus}
          </div>
        </div>
      )}

      <div className="p-4 space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400">Loading stacking data...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-gray-400">Minimum</p>
                <p className="text-lg font-bold text-white">{stackingInfo?.minimumAmount || 50} STX</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-gray-400">Cycle Length</p>
                <p className="text-lg font-bold text-white">{stackingInfo?.rewardCycleLength || 2100} cycles</p>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400 font-medium">Your Status</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{userStatus?.isStacking ? 'Active' : 'Not Stacking'}</div>
              <p className="text-xs text-gray-400">{userStatus?.isStacking ? `Locked for ${userStatus?.lockPeriod || 12} cycles` : 'Start stacking to earn rewards'}</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Amount to Stack</label>
              <div className="relative">
                <input
                  type="number"
                  value={stackAmount}
                  onChange={(e) => setStackAmount(e.target.value)}
                  placeholder="Enter STX amount"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">STX</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={initiateStacking}
                disabled={txLoading !== null}
                className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-white font-semibold hover:scale-105 transition-transform disabled:opacity-50"
              >
                {txLoading === 'stack' ? 'Processing...' : 'Stack STX'}
              </button>
              <button
                onClick={delegateStack}
                disabled={txLoading !== null}
                className="p-3 bg-white/10 border border-white/20 rounded-xl text-white font-semibold hover:bg-white/20 disabled:opacity-50"
              >
                {txLoading === 'delegate' ? 'Processing...' : 'Delegate'}
              </button>
            </div>

            <a href="https://stacking.club" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm text-purple-400 hover:text-purple-300">
              Learn more about Stacking <ExternalLink className="w-4 h-4" />
            </a>
          </>
        )}
      </div>
    </div>
  );
}
