'use client';

import { useState } from 'react';
import { Wallet, Search, ExternalLink, Copy, CheckCircle, Globe } from 'lucide-react';
import { AppConfig, UserSession, showConnect } from '@stacks/connect';
import { stringCV, callReadOnlyFunction, cvToJSON, StacksMainnet } from '@stacks/transactions';

const appConfig = new AppConfig(['store_write']);
const userSession = new UserSession({ appConfig });

const BNS_CONTRACT = 'SP000000000000000000001Q6VF78.bns';

export default function BNSResolver() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse BNS', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const resolveName = async () => {
    if (!searchQuery) return;
    setLoading(true);
    setError(null);

    try {
      const network = new StacksMainnet();
      const nameParts = searchQuery.toLowerCase().split('.');
      const name = nameParts[0];
      const namespace = nameParts[1] || 'stx';

      const result = await callReadOnlyFunction({
        contractAddress: BNS_CONTRACT,
        contractName: 'bns',
        functionName: 'name-resolve',
        functionArgs: [stringCV(namespace), stringCV(name)],
        network
      });

      const data = cvToJSON(result);
      if (data.value) {
        setResolvedAddress(data.value.owner.value);
        setResolvedName(`${name}.${namespace}`);
      } else {
        setError('Name not found');
      }
    } catch (err) {
      setError('Failed to resolve name');
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = () => {
    if (resolvedAddress) {
      navigator.clipboard.writeText(resolvedAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">BNS Resolver</h3>
            <p className="text-xs text-gray-400">Resolve .stx names</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {!walletConnected ? (
          <div className="text-center py-6">
            <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-semibold text-white">
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter BNS name (e.g., alice.stx)"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500"
              />
              <button onClick={resolveName} disabled={loading} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-600 rounded-lg">
                <Search className="w-5 h-5 text-white" />
              </button>
            </div>

            {loading && (
              <div className="text-center py-4">
                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>
            )}

            {resolvedAddress && (
              <div className="p-4 bg-green-500/20 border border-green-500/30 rounded-xl">
                <p className="text-xs text-green-400 mb-1">Resolved Address</p>
                <p className="text-white font-mono text-sm break-all">{resolvedAddress}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={copyAddress} className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <a href={`https://explorer.hiro.so/address/${resolvedAddress}?chain=mainnet`} target="_blank" rel="noopener" className="flex-1 p-2 bg-white/10 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Explorer
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
