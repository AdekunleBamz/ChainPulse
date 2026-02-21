import { Navbar } from '@/components/Navbar';

// ... (rest of imports and interfaces remains until Dashboard component)

export default function Dashboard() {
  // ... (state hooks remain)

  // Landing Page
  if (!showDashboard) {
    return (
      <div className="relative min-h-screen">
        <Navbar
          userAddress={userAddress}
          walletConnected={walletConnected}
          connectWallet={connectWallet}
          disconnectWallet={disconnectWallet}
        />

        <main className="relative z-10 px-6 pt-20 pb-20">
          <div className="max-w-5xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-pulse-cyan/10 border border-pulse-cyan/20 rounded-full mb-8 animate-float">
              <Sparkles className="w-4 h-4 text-pulse-cyan" />
              <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Hiro Chainhooks Powered</span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            </div>

            {/* Main Heading */}
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[1.1] tracking-tighter">
              <span className="text-white">Pulse the</span>
              <br />
              <span className="bg-gradient-to-r from-pulse-cyan via-pulse-purple to-pulse-pink bg-clip-text text-transparent">
                Blockchain
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
              Real-time activity tracking on Stacks. Send pulses, earn rank, and dominate the leaderboard.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24">
              <button
                onClick={connectWallet}
                className="group relative px-10 py-5 bg-white text-black rounded-2xl font-black text-xl shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:scale-105 transition-all flex items-center gap-3 overflow-hidden"
              >
                <Wallet className="w-6 h-6" />
                Connect Wallet
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => setShowDashboard(true)}
                className="px-10 py-5 glass-morphism font-black text-xl text-white hover:bg-white/10 transition-all active:scale-95"
              >
                Launch Tracker
              </button>
            </div>

            {/* Live Stats Preview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
              {[
                { icon: Users, label: 'Unique Users', value: loading ? '...' : stats.totalUsers, color: 'text-pulse-cyan', bg: 'bg-pulse-cyan/10' },
                { icon: Activity, label: 'Transactions', value: loading ? '...' : stats.totalTransactions, color: 'text-pulse-purple', bg: 'bg-pulse-purple/10' },
                { icon: Zap, label: 'Chainhooks', value: '9', color: 'text-pulse-blue', bg: 'bg-pulse-blue/10' },
                { icon: TrendingUp, label: 'Fees (STX)', value: loading ? '...' : formatSTX(stats.totalFees), color: 'text-pulse-pink', bg: 'bg-pulse-pink/10' },
              ].map((s, i) => (
                <div key={i} className="glass-morphism p-8 group hover:border-white/20">
                  <div className={`w-14 h-14 mb-4 ${s.bg} rounded-2xl flex items-center justify-center mx-auto transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                    <s.icon className={`w-7 h-7 ${s.color}`} />
                  </div>
                  <p className="text-3xl font-black text-white mb-1">{s.value}</p>
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 text-left">
              {[
                { icon: Globe, title: 'Deep Insights', desc: 'Direct-to-chain data streams via Hiro API.', color: 'text-pulse-cyan' },
                { icon: Shield, title: 'Mainnet Ready', desc: 'Production-grade smart contracts on Stacks.', color: 'text-pulse-purple' },
                { icon: Trophy, title: 'Pulse Rank', desc: 'Dynamic leaderboard driven by on-chain activity.', color: 'text-pulse-pink' },
              ].map((f, i) => (
                <div key={i} className="glass-morphism p-8 group hover:bg-white/[0.05]">
                  <f.icon className={`w-10 h-10 ${f.color} mb-6 transition-transform group-hover:scale-110`} />
                  <h3 className="text-2xl font-black text-white mb-3">{f.title}</h3>
                  <p className="text-gray-400 font-medium leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/5 py-10 mt-20">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">ChainPulse</span>
            </div>
            <p className="text-gray-500 text-sm font-medium">
              Built for Stacks Builders • Live on Mainnet • © 2026
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Dashboard with Real Data
  return (
    <div className="min-h-screen bg-gray-950 relative">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-gray-950 to-blue-900/20" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/15 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-600/15 rounded-full filter blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">ChainPulse</span>
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-bold">MAINNET</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-xs">Refresh</span>
            </button>
            {walletConnected ? (
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white font-mono">
                  {formatAddress(userAddress || '')}
                </span>
                <button
                  onClick={disconnectWallet}
                  className="px-3 py-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition-all"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg text-white font-semibold hover:scale-105 transition-transform"
              >
                <Wallet className="w-4 h-4" />
                Connect
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Status Toast */}
      {txStatus && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-2xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            {txStatus}
          </div>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50">
          <div className="px-6 py-3 bg-red-600 text-white rounded-xl shadow-2xl">
            {error}
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-6xl mx-auto px-5 py-6">
        {/* Action Buttons */}
        {walletConnected && (
          <div className="mb-6">
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Rocket className="w-5 h-5 text-purple-400" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { fn: sendPulse, icon: Send, name: 'Send Pulse', cost: '~0.001 STX', bg: 'from-blue-500 to-cyan-500', key: 'send-pulse' },
                { fn: sendBoost, icon: Zap, name: 'Boost', cost: '~0.005 STX', bg: 'from-yellow-500 to-orange-500', key: 'send-boost' },
                { fn: dailyCheckin, icon: CheckCircle, name: 'Check In', cost: 'Gas only', bg: 'from-green-500 to-emerald-500', key: 'daily-checkin-action' },
                { fn: sendMegaPulse, icon: Flame, name: 'Mega Pulse', cost: '~0.005 STX', bg: 'from-red-500 to-pink-500', key: 'send-mega-pulse' },
                { fn: completeChallenge, icon: Trophy, name: 'Challenge', cost: '~0.003 STX', bg: 'from-purple-500 to-indigo-500', key: 'complete-challenge' },
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={action.fn}
                  disabled={txLoading !== null}
                  className={`group p-4 bg-gradient-to-br ${action.bg} rounded-xl text-white hover:scale-105 hover:shadow-xl transition-all disabled:opacity-50 disabled:hover:scale-100`}
                >
                  {txLoading === action.key ? (
                    <div className="w-7 h-7 mb-2 mx-auto border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <action.icon className="w-7 h-7 mb-2 mx-auto group-hover:scale-110 transition-transform" />
                  )}
                  <p className="font-bold text-sm">{action.name}</p>
                  <p className="text-xs opacity-80">{action.cost}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stats from Real Data */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { icon: Users, label: 'Unique Users', value: loading ? '...' : stats.totalUsers, bg: 'from-blue-500 to-cyan-500' },
            { icon: Activity, label: 'Total TXs', value: loading ? '...' : stats.totalTransactions, bg: 'from-green-500 to-emerald-500' },
            { icon: CheckCircle, label: 'Successful', value: loading ? '...' : stats.successfulTxs, bg: 'from-yellow-500 to-orange-500' },
            { icon: TrendingUp, label: 'Fees (STX)', value: loading ? '...' : formatSTX(stats.totalFees), bg: 'from-purple-500 to-pink-500' },
          ].map((s, i) => (
            <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
              <div className={`w-10 h-10 mb-2 bg-gradient-to-br ${s.bg} rounded-lg flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Leaderboard - Real Data */}
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Leaderboard
              </h2>
              <span className="text-xs text-gray-400">By TX Count</span>
            </div>
            <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-gray-400">
                  <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p>Loading from blockchain...</p>
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No activity yet</p>
                </div>
              ) : (
                leaderboard.slice(0, 10).map((entry, index) => (
                  <a
                    key={entry.user}
                    href={`https://explorer.hiro.so/address/${entry.user}?chain=mainnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 flex items-center gap-3 hover:bg-white/5 transition-all block"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                        index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                          index === 2 ? 'bg-gradient-to-br from-orange-400 to-red-500' :
                            'bg-gray-600'
                      }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{formatAddress(entry.user)}</p>
                      <p className="text-xs text-gray-400">{formatSTX(entry.totalFees)} STX fees</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-bold">{entry.txCount}</p>
                      <p className="text-xs text-gray-400">txs</p>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>

          {/* Activity Feed - Real Data */}
          <div className="md:col-span-2 bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                Live Activity
              </h2>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">
                ⚡ Real Blockchain Data
              </span>
            </div>
            <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="p-12 text-center text-gray-400">
                  <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-lg">Fetching from Hiro API...</p>
                </div>
              ) : activities.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                  <Activity className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No transactions found</p>
                  <p className="text-sm mt-2">Be the first to send a pulse!</p>
                </div>
              ) : (
                activities.map((activity) => (
                  <a
                    key={activity.id}
                    href={`https://explorer.hiro.so/txid/${activity.txId}?chain=mainnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 flex items-center gap-4 hover:bg-white/5 transition-all block"
                  >
                    <div className={`w-11 h-11 rounded-lg bg-gradient-to-br ${getEventColor(activity.eventType)} flex items-center justify-center text-white`}>
                      {getEventIcon(activity.eventType)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <p className="text-white font-medium capitalize">
                            {activity.eventType.replace(/-/g, ' ')}
                          </p>
                          <span className={`px-2 py-0.5 rounded text-xs ${activity.status === 'success'
                              ? 'bg-green-500/20 text-green-400'
                              : activity.status === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                            {activity.status}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {formatTime(activity.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">{formatAddress(activity.user)}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500">Block #{activity.blockHeight}</span>
                        <span className="text-xs text-yellow-400">{formatSTX(activity.fee)} STX fee</span>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-500" />
                  </a>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Contract Info */}
        <div className="mt-6 p-5 bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-xl">
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/30">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Live on Stacks Mainnet</h3>
              <p className="text-gray-300 text-sm mb-3">All data fetched directly from the blockchain via Hiro API.</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://explorer.hiro.so/address/${PULSE_CORE_CONTRACT}?chain=mainnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-white/10 rounded-full text-xs text-white hover:bg-white/20 transition-all flex items-center gap-1"
                >
                  pulse-core <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`https://explorer.hiro.so/address/${PULSE_REWARDS_CONTRACT}?chain=mainnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-white/10 rounded-full text-xs text-white hover:bg-white/20 transition-all flex items-center gap-1"
                >
                  pulse-rewards <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`https://explorer.hiro.so/address/${PULSE_BADGE_CONTRACT}?chain=mainnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-white/10 rounded-full text-xs text-white hover:bg-white/20 transition-all flex items-center gap-1"
                >
                  pulse-badge-nft <ExternalLink className="w-3 h-3" />
                </a>
                <span className="px-3 py-1 bg-green-500/20 rounded-full text-xs text-green-400">9 Chainhooks Active</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-5 mt-8">
        <p className="text-center text-gray-500 text-sm">ChainPulse • Stacks Builder Challenge Week 2 • Live on Mainnet</p>
      </footer>
    </div>
  );
}
