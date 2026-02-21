'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Zap,
  Trophy,
  Clock,
  TrendingUp,
  Users,
  Flame,
  Wallet,
  Send,
  Rocket,
  CheckCircle,
  Sparkles,
  ArrowRight,
  Globe,
  Shield,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import {
  AnchorMode,
  PostConditionMode,
  uintCV,
  FungibleConditionCode,
  makeStandardSTXPostCondition
} from '@stacks/transactions';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Navbar } from '@/components/Navbar';
import AppLayout from './components/AppLayout';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

const PULSE_CORE_CONTRACT = 'SP3FKNEZ86RG5RT7SZ5FBRGH85FZNG94ZH1MCGG6N.pulse-core';
const CONTRACT_ADDRESS = 'SP3FKNEZ86RG5RT7SZ5FBRGH85FZNG94ZH1MCGG6N';
const CONTRACT_NAME = 'pulse-core';
const HIRO_API = 'https://api.hiro.so';

interface Transaction {
  tx_id: string;
  sender_address: string;
  tx_status: string;
  tx_type: string;
  block_height: number;
  burn_block_time: number;
  burn_block_time_iso: string;
  fee_rate: string;
  contract_call?: {
    function_name: string;
    function_args: any[];
  };
}

interface ActivityRecord {
  id: string;
  txId: string;
  user: string;
  eventType: string;
  blockHeight: number;
  timestamp: string;
  fee: number;
  status: string;
}

interface LeaderboardEntry {
  user: string;
  txCount: number;
  totalFees: number;
  lastActive: string;
}

interface Stats {
  totalTransactions: number;
  totalUsers: number;
  totalFees: number;
  successfulTxs: number;
}

interface ChartData {
  time: string;
  count: number;
  fees: number;
}

export default function Dashboard() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [stats, setStats] = useState<Stats>({ totalTransactions: 0, totalUsers: 0, totalFees: 0, successfulTxs: 0 });
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [txLoading, setTxLoading] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    if (userSession.isUserSignedIn()) {
      const userData = userSession.loadUserData();
      setWalletConnected(true);
      setUserAddress(userData.profile.stxAddress.mainnet);
      setShowDashboard(true);
    }
  }, []);

  const fetchBlockchainData = async () => {
    try {
      const txResponse = await fetch(`${HIRO_API}/extended/v1/address/${PULSE_CORE_CONTRACT}/transactions?limit=50`);
      if (!txResponse.ok) throw new Error('Failed to fetch transactions');
      const txData = await txResponse.json();
      const transactions: Transaction[] = txData.results || [];

      const processedActivities: ActivityRecord[] = transactions
        .filter((tx: Transaction) => tx.tx_type === 'contract_call')
        .map((tx: Transaction) => ({
          id: tx.tx_id,
          txId: tx.tx_id,
          user: tx.sender_address,
          eventType: tx.contract_call?.function_name || 'unknown',
          blockHeight: tx.block_height,
          timestamp: tx.burn_block_time_iso,
          fee: parseInt(tx.fee_rate) || 0,
          status: tx.tx_status
        }));
      setActivities(processedActivities);

      const timeGroups: Record<string, { count: number, fees: number }> = {};
      processedActivities.forEach(act => {
        const time = new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (!timeGroups[time]) timeGroups[time] = { count: 0, fees: 0 };
        timeGroups[time].count++;
        timeGroups[time].fees += act.fee;
      });
      const processedChartData = Object.entries(timeGroups)
        .map(([time, data]) => ({ time, count: data.count, fees: data.fees }))
        .slice(-10);
      setChartData(processedChartData);

      const userStats: Record<string, LeaderboardEntry> = {};
      transactions.forEach((tx: Transaction) => {
        if (tx.tx_type === 'contract_call') {
          const user = tx.sender_address;
          if (!userStats[user]) userStats[user] = { user, txCount: 0, totalFees: 0, lastActive: tx.burn_block_time_iso };
          userStats[user].txCount++;
          userStats[user].totalFees += parseInt(tx.fee_rate) || 0;
        }
      });
      setLeaderboard(Object.values(userStats).sort((a, b) => b.txCount - a.txCount));
      setStats({
        totalTransactions: transactions.length,
        totalUsers: new Set(transactions.map((tx: Transaction) => tx.sender_address)).size,
        totalFees: transactions.reduce((sum: number, tx: Transaction) => sum + (parseInt(tx.fee_rate) || 0), 0),
        successfulTxs: transactions.filter((tx: Transaction) => tx.tx_status === 'success').length
      });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchBlockchainData();
    const interval = setInterval(fetchBlockchainData, 30000);
    return () => clearInterval(interval);
  }, []);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
        setShowDashboard(true);
      },
      userSession,
    });
  };

  const disconnectWallet = () => { userSession.signUserOut(); setWalletConnected(false); setUserAddress(null); };

  const callContract = async (functionName: string, functionArgs: any[], postConditionAmount?: number) => {
    if (!walletConnected || !userAddress) { alert('Connect wallet first'); return; }
    setTxLoading(functionName);
    setTxStatus('Opening wallet...');
    try {
      const postConditions = postConditionAmount ? [makeStandardSTXPostCondition(userAddress, FungibleConditionCode.LessEqual, postConditionAmount)] : [];
      const txOptions = {
        contractAddress: CONTRACT_ADDRESS, contractName: CONTRACT_NAME, functionName, functionArgs,
        network: 'mainnet' as const, anchorMode: AnchorMode.Any, postConditionMode: PostConditionMode.Deny, postConditions,
        onFinish: (data: any) => {
          setTxStatus(`Submitted! TX: ${data.txId.slice(0, 8)}...`);
          setTimeout(() => { setTxStatus(null); setTxLoading(null); setTimeout(fetchBlockchainData, 5000); }, 3000);
        },
        onCancel: () => { setTxStatus(null); setTxLoading(null); },
      };
      const { openContractCall } = await import('@stacks/connect');
      await openContractCall(txOptions);
    } catch (error) {
      setTxStatus('Error: ' + (error as Error).message);
      setTxLoading(null);
      setTimeout(() => setTxStatus(null), 5000);
    }
  };

  const formatAddress = (address: string) => `${address.slice(0, 6)}...${address.slice(-4)}`;
  const formatSTX = (microSTX: number) => (microSTX / 1000000).toFixed(4);
  const formatTime = (isoString: string) => {
    const diffMins = Math.floor((new Date().getTime() - new Date(isoString).getTime()) / 60000);
    return diffMins < 1 ? 'Just now' : diffMins < 60 ? `${diffMins}m ago` : `${Math.floor(diffMins / 60)}h ago`;
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-pulse-purple/10 rounded-full blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 10, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-pulse-cyan/10 rounded-full blur-[120px]"
        />
      </div>

      <Navbar userAddress={userAddress} walletConnected={walletConnected} connectWallet={connectWallet} disconnectWallet={disconnectWallet} />

      <AnimatePresence mode="wait">
        {!showDashboard ? (
          <motion.main
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 px-6 pt-20 pb-20 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-pulse-cyan/10 border border-pulse-cyan/20 rounded-full mb-8 animate-float"
              >
                <Sparkles className="w-4 h-4 text-pulse-cyan" />
                <span className="text-xs font-bold text-gray-300 tracking-widest uppercase">Hiro Chainhooks Powered</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="heading-xl mb-8"
              >
                <span className="text-white">Pulse the</span> <br />
                <span className="text-gradient">Blockchain</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="subheading mb-12 max-w-2xl mx-auto"
              >
                Real-time activity tracking on Stacks. Send pulses, earn rank, and dominate the leaderboard.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24"
              >
                <button
                  onClick={connectWallet}
                  aria-label="Connect Stacks Wallet"
                  className="group relative px-10 py-5 bg-white text-black rounded-2xl font-black text-xl hover:scale-105 transition-all flex items-center gap-3 active:scale-95 shadow-xl shadow-white/10"
                >
                  <Wallet className="w-6 h-6" /> Connect Wallet <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => setShowDashboard(true)} aria-label="Launch Dashboard" className="px-10 py-5 glass-morphism font-black text-xl text-white hover:bg-white/10 transition-all active:scale-95">Launch Tracker</button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-24"
              >
                {[
                  { icon: Users, label: 'Unique Users', value: stats.totalUsers, color: 'text-pulse-cyan', bg: 'bg-pulse-cyan/10' },
                  { icon: Activity, label: 'Transactions', value: stats.totalTransactions, color: 'text-pulse-purple', bg: 'bg-pulse-purple/10' },
                  { icon: Zap, label: 'Chainhooks', value: '9', color: 'text-pulse-blue', bg: 'bg-pulse-blue/10' },
                  { icon: TrendingUp, label: 'Fees (STX)', value: formatSTX(stats.totalFees), color: 'text-pulse-pink', bg: 'bg-pulse-pink/10' },
                ].map((s, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -5 }}
                    className="glass-morphism p-8 group"
                  >
                    <div className={`w-14 h-14 mb-4 ${s.bg} rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform`}><s.icon className={`w-7 h-7 ${s.color}`} /></div>
                    <p className="text-3xl font-black text-white mb-1">{s.value}</p>
                    <p className="text-sm font-bold text-gray-500 tracking-widest uppercase">{s.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </motion.main>
        ) : (
          <AppLayout
            userAddress={userAddress}
            walletConnected={walletConnected}
            connectWallet={connectWallet}
          >
            <div className="max-w-7xl mx-auto px-6 py-12">
              {txStatus && (
                <motion.div
                  initial={{ opacity: 0, y: -20, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: -20, x: '-50%' }}
                  className="fixed top-20 left-1/2 z-50 px-6 py-3 glass-morphism border-pulse-cyan/30 text-white rounded-full shadow-2xl flex items-center gap-3"
                >
                  <div className="w-4 h-4 border-2 border-pulse-cyan border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-bold uppercase tracking-wider">{txStatus}</span>
                </motion.div>
              )}

              <section className="mb-12">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 glass-morphism flex items-center justify-center rounded-lg"><Rocket className="w-4 h-4 text-pulse-purple" /></div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Quick Actions</h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { id: 'send-pulse', fn: () => callContract('send-pulse', [], 100000), icon: Send, name: 'Pulse', cost: '~0.001 STX', color: 'hover:border-pulse-cyan hover:shadow-pulse-cyan/10' },
                    { id: 'send-boost', fn: () => callContract('send-boost', [], 500000), icon: Zap, name: 'Boost', cost: '~0.005 STX', color: 'hover:border-yellow-400 hover:shadow-yellow-400/10' },
                    { id: 'daily-checkin', fn: () => callContract('daily-checkin-action', []), icon: CheckCircle, name: 'Check In', cost: 'Gas only', color: 'hover:border-green-400 hover:shadow-green-400/10' },
                    { id: 'mega-pulse', fn: () => callContract('send-mega-pulse', [uintCV(5)], 500000), icon: Flame, name: 'Mega', cost: '~0.005 STX', color: 'hover:border-pulse-pink hover:shadow-pulse-pink/10' },
                    { id: 'complete-challenge', fn: () => callContract('complete-challenge', [uintCV(1)], 300000), icon: Trophy, name: 'Challenge', cost: '~0.003 STX', color: 'hover:border-pulse-purple hover:shadow-pulse-purple/10' },
                  ].map((action) => (
                    <motion.button
                      key={action.id}
                      onClick={action.fn}
                      disabled={txLoading !== null}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className={`glass-morphism p-6 flex flex-col items-center group transition-all ${action.color}`}
                    >
                      {txLoading === action.id ? <div className="w-8 h-8 mb-3 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <action.icon className="w-8 h-8 mb-3 transition-transform group-hover:scale-110" />}
                      <span className="font-black text-white text-sm uppercase tracking-wider">{action.name}</span>
                      <span className="text-[10px] text-gray-500 font-bold mt-1 uppercase leading-none">{action.cost}</span>
                    </motion.button>
                  ))}
                </div>
              </section>

              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="mb-12"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 glass-morphism flex items-center justify-center rounded-lg"><TrendingUp className="w-4 h-4 text-pulse-cyan" /></div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">Pulse Activity</h2>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-500">
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-pulse-cyan" /> Transactions</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-pulse-purple" /> Fees</div>
                  </div>
                </div>
                <div className="h-[300px] w-full glass-morphism p-6 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorFees" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis
                        dataKey="time"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold' }}
                        dy={10}
                      />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'rgba(13, 13, 13, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
                        itemStyle={{ fontWeight: 'bold', textTransform: 'uppercase' }}
                      />
                      <Area type="monotone" dataKey="count" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                      <Area type="monotone" dataKey="fees" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorFees)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mb-12"
              >
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 glass-morphism flex items-center justify-center rounded-lg"><Users className="w-4 h-4 text-pulse-purple" /></div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Top User Distribution</h2>
                </div>
                <div className="h-[250px] w-full glass-morphism p-6 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={leaderboard.slice(0, 8).map(entry => ({ name: formatAddress(entry.user), count: entry.txCount }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 'bold' }}
                      />
                      <YAxis hide />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ backgroundColor: 'rgba(13, 13, 13, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                      />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {leaderboard.slice(0, 8).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#06b6d4' : 'rgba(139, 92, 246, 0.4)'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.section>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12"
              >
                {[
                  { label: 'Network Users', value: stats.totalUsers, icon: Users, color: 'text-pulse-cyan' },
                  { label: 'Total Pulses', value: stats.totalTransactions, icon: Activity, color: 'text-pulse-purple' },
                  { label: 'Confirmation Rate', value: `${((stats.successfulTxs / (stats.totalTransactions || 1)) * 100).toFixed(0)}%`, icon: CheckCircle, color: 'text-green-400' },
                  { label: 'Gas Contribution', value: formatSTX(stats.totalFees), icon: TrendingUp, color: 'text-pulse-pink' },
                ].map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * i, duration: 0.4 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="glass-morphism p-6 flex items-center gap-4 group"
                  >
                    <div className="w-12 h-12 glass-morphism flex items-center justify-center rounded-xl transition-transform group-hover:scale-110"><s.icon className={`w-6 h-6 ${s.color}`} /></div>
                    <div>
                      <p className="text-2xl font-black text-white leading-tight">{s.value}</p>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{s.label}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <div className="grid lg:grid-cols-3 gap-8">
                <section className="lg:col-span-1 glass-morphism overflow-hidden border border-white/5">
                  <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <h2 className="font-black text-white uppercase tracking-tight flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-400" /> Leaderboard</h2>
                  </div>
                  <div className="divide-y divide-white/5 h-[500px] overflow-y-auto custom-scrollbar">
                    {loading ? <div className="p-12 text-center text-gray-400 animate-pulse font-bold uppercase tracking-widest text-xs">Syncing Blockchain...</div> :
                      leaderboard.slice(0, 15).map((entry, i) => (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 * i }}
                          key={entry.user}
                          className="p-4 flex items-center gap-4 group hover:bg-white/[0.03] transition-colors"
                        >
                          <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${i < 3 ? 'bg-pulse-cyan/20 text-pulse-cyan border border-pulse-cyan/30' : 'bg-white/5 text-gray-600'}`}>
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white font-mono truncate">{formatAddress(entry.user)}</p>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{formatSTX(entry.totalFees)} STX</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-black text-white">{entry.txCount}</p>
                            <p className="text-[9px] font-black text-pulse-cyan uppercase leading-none">Pulses</p>
                          </div>
                        </motion.div>
                      ))}
                  </div>
                </section>

                <section className="lg:col-span-2 glass-morphism overflow-hidden border border-white/5">
                  <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <h2 className="font-black text-white uppercase tracking-tight flex items-center gap-2"><Activity className="w-5 h-5 text-pulse-cyan" /> Live Activity</h2>
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                      <motion.span
                        animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-1.5 h-1.5 bg-green-500 rounded-full"
                      />
                      <span className="text-[10px] font-black text-green-400 uppercase tracking-widest text-shadow-glow">Live Stream</span>
                    </div>
                  </div>
                  <div className="divide-y divide-white/5 h-[500px] overflow-y-auto custom-scrollbar">
                    {loading ? <div className="p-12 text-center text-gray-400 animate-pulse font-bold uppercase tracking-widest text-xs font-medium">Listening to Stacks...</div> :
                      activities.map((activity, i) => (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 * i }}
                          key={activity.id}
                          className="p-6 flex items-center gap-5 group hover:bg-white/[0.03] transition-colors"
                        >
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 bg-white/5 border border-white/5">
                            <Activity className="w-5 h-5 text-pulse-cyan" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-black text-white uppercase tracking-tight">{activity.eventType.replace(/-/g, ' ')}</span>
                              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{formatTime(activity.timestamp)}</span>
                            </div>
                            <p className="text-sm font-bold text-gray-400 font-mono">{formatAddress(activity.user)}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Block #{activity.blockHeight}</span>
                              <span className="text-[10px] font-black text-pulse-cyan/60 uppercase tracking-widest">{formatSTX(activity.fee)} STX Fee</span>
                            </div>
                          </div>
                          <a href={`https://explorer.hiro.so/txid/${activity.txId}?chain=mainnet`} target="_blank" rel="noopener noreferrer" className="p-2 glass-morphism text-gray-500 hover:text-white transition-colors border-white/5"><ExternalLink className="w-4 h-4" /></a>
                        </motion.div>
                      ))}
                  </div>
                </section>
              </div>
            </div>
          </AppLayout>
        )}
      </AnimatePresence>

      <footer className="border-t border-white/5 py-12 mt-20 text-center">
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em]">ChainPulse • Stacks Ecosystem • Powered by Hiro Chainhooks</p>
      </footer>
    </div>
  );
}
