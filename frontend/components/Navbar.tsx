'use client';

import { Activity, ExternalLink, Wallet } from 'lucide-react';

interface NavbarProps {
    userAddress: string | null;
    walletConnected: boolean;
    connectWallet: () => void;
    disconnectWallet: () => void;
    isMainnet?: boolean;
}

export function Navbar({
    userAddress,
    walletConnected,
    connectWallet,
    disconnectWallet,
    isMainnet = true
}: NavbarProps) {
    return (
        <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/60 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2 group cursor-pointer transition-all hover:opacity-80">
                    <div className="w-10 h-10 bg-gradient-to-br from-pulse-cyan to-pulse-purple rounded-xl flex items-center justify-center shadow-lg shadow-pulse-cyan/20 group-hover:scale-105 transition-transform">
                        <Activity className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-bold tracking-tight text-white leading-tight">ChainPulse</span>
                        {isMainnet && (
                            <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest px-1.5 py-0.5 bg-green-500/10 rounded w-fit">Mainnet</span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-6 mr-4 border-r border-white/10 pr-6">
                        <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Dashboard</a>
                        <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Leaderboard</a>
                        <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Stats</a>
                    </div>

                    {!walletConnected ? (
                        <button
                            onClick={connectWallet}
                            className="group relative flex items-center gap-2 px-5 py-2.5 bg-white text-black font-bold text-sm rounded-full hover:bg-white/90 transition-all active:scale-95 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-pulse-cyan/20 to-pulse-purple/20 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
                            <Wallet className="w-4 h-4 relative z-10" />
                            <span className="relative z-10">Connect Wallet</span>
                        </button>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex flex-col items-end mr-2">
                                <span className="text-[10px] text-gray-400 font-medium font-mono uppercase">User Address</span>
                                <span className="text-xs font-bold text-white font-mono">{userAddress?.slice(0, 6)}...{userAddress?.slice(-4)}</span>
                            </div>
                            <button
                                onClick={disconnectWallet}
                                className="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-all active:scale-95"
                            >
                                Disconnect
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
