'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Activity,
    Trophy,
    Settings,
    Menu,
    X,
    ChevronLeft,
    ChevronRight,
    TrendingUp,
    Wallet,
    Zap
} from 'lucide-react';

interface SidebarItemProps {
    icon: any;
    label: string;
    active?: boolean;
    collapsed?: boolean;
    onClick?: () => void;
}

const SidebarItem = ({ icon: Icon, label, active, collapsed, onClick }: SidebarItemProps) => (
    <a
        href={`#${label.toLowerCase().replace(/\s+/g, '-')}`}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => {
            e.preventDefault();
            const id = label.toLowerCase().replace(/\s+/g, '-');
            const element = document.getElementById(id);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            onClick?.();
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${active
            ? 'bg-pulse-cyan/10 text-pulse-cyan border border-pulse-cyan/20'
            : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
    >
        <Icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${active ? 'text-pulse-cyan' : ''}`} aria-hidden="true" />
        {!collapsed && <span className="font-bold text-[10px] tracking-widest uppercase">{label}</span>}
    </a>
);

export default function AppLayout({ children, userAddress, walletConnected, connectWallet }: any) {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'activity', label: 'Live Activity', icon: Activity },
        { id: 'analytics', label: 'Analytics', icon: TrendingUp },
        { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="flex min-h-screen bg-[#050505] text-white">
            {/* Sidebar - Desktop */}
            <aside
                className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 bg-black/40 backdrop-blur-xl border-r border-white/5 transition-all duration-500 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'
                    }`}
            >
                <div className="p-6 flex items-center justify-between">
                    {!isSidebarCollapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex items-center gap-2"
                        >
                            <div className="w-8 h-8 bg-gradient-to-br from-pulse-cyan to-pulse-purple rounded-lg flex items-center justify-center">
                                <Zap className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-black text-xl tracking-tighter uppercase italic">Pulse</span>
                        </motion.div>
                    )}
                    <button
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="p-2 glass-morphism text-gray-400 hover:text-white rounded-lg transition-colors border-white/5 mx-auto"
                    >
                        {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                </div>

                <nav className="flex-1 px-3 py-6 space-y-2">
                    {menuItems.map((item) => (
                        <SidebarItem
                            key={item.id}
                            icon={item.icon}
                            label={item.label}
                            active={activeTab === item.id}
                            collapsed={isSidebarCollapsed}
                            onClick={() => setActiveTab(item.id)}
                        />
                    ))}
                </nav>

                <div className="p-4 mt-auto">
                    {!isSidebarCollapsed ? (
                        <div className="glass-morphism p-4 border-white/5 text-center">
                            <div className="flex items-center gap-3 mb-4 last:mb-0">
                                <div className="w-8 h-8 rounded-full bg-pulse-cyan/20 flex items-center justify-center">
                                    <Wallet className="w-4 h-4 text-pulse-cyan" />
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none">Status</p>
                                    <p className="text-[11px] font-black text-white uppercase mt-1">{walletConnected ? 'Connected' : 'Ready'}</p>
                                </div>
                            </div>
                            {!walletConnected && (
                                <button
                                    onClick={connectWallet}
                                    className="w-full mt-4 py-2 bg-white text-black text-xs font-black uppercase rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Connect
                                </button>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={connectWallet}
                            className="w-12 h-12 glass-morphism border-white/5 flex items-center justify-center text-pulse-cyan rounded-xl mx-auto hover:bg-white/5"
                        >
                            <Wallet size={20} />
                        </button>
                    )}
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 inset-x-0 z-50 glass-morphism h-16 px-6 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-pulse-cyan to-pulse-purple rounded-lg flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-black text-xl tracking-tighter uppercase italic">Pulse</span>
                </div>
                <button
                    onClick={() => setIsMobileMenuOpen(true)}
                    className="p-2 text-gray-400 hover:text-white"
                >
                    <Menu size={24} />
                </button>
            </header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm lg:hidden"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 right-0 z-[70] w-full max-w-xs bg-black/90 backdrop-blur-2xl border-l border-white/10 lg:hidden p-6"
                        >
                            <div className="flex justify-end mb-8">
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 glass-morphism rounded-lg text-gray-400"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <nav className="space-y-4">
                                {menuItems.map((item) => (
                                    <SidebarItem
                                        key={item.id}
                                        icon={item.icon}
                                        label={item.label}
                                        active={activeTab === item.id}
                                        onClick={() => {
                                            setActiveTab(item.id);
                                            setIsMobileMenuOpen(false);
                                        }}
                                    />
                                ))}
                            </nav>
                            <div className="mt-12 glass-morphism p-6 border-white/5">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-full bg-pulse-purple/20 flex items-center justify-center">
                                        <Wallet className="w-6 h-6 text-pulse-purple" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Network</p>
                                        <p className="font-black text-white uppercase italic">Stacks Mainnet</p>
                                    </div>
                                </div>
                                {!walletConnected && (
                                    <button
                                        onClick={connectWallet}
                                        className="w-full py-4 bg-white text-black font-black uppercase rounded-2xl hover:bg-gray-200"
                                    >
                                        Connect Wallet
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main
                className={`flex-1 transition-all duration-500 pt-16 lg:pt-0 ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
                    }`}
            >
                {children}
            </main>
        </div>
    );
}
