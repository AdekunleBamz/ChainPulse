'use client';

import { useState, useEffect } from 'react';
import { Wallet, Image, RefreshCw, ExternalLink, Grid, List, Filter, Send } from 'lucide-react';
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

// NFT contract addresses
const BADGE_CONTRACT = 'SP3FKNEZ86RG5RT7SZ5FBRGH85FZNG94ZH1MCGG6N.pulse-badge-nft';
const STACKS_API = 'https://api.hiro.so';

interface NFT {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  contractAddress: string;
  contractName: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  traits: { trait: string; value: string }[];
}

export default function NFTGallery() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [txLoading, setTxLoading] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);

  useEffect(() => {
    if (userSession.isUserSignedIn()) {
      const userData = userSession.loadUserData();
      setWalletConnected(true);
      setUserAddress(userData.profile.stxAddress.mainnet);
    }
  }, []);

  useEffect(() => {
    if (walletConnected && userAddress) {
      fetchNFTs();
    }
  }, [walletConnected, userAddress]);

  const fetchNFTs = async () => {
    if (!userAddress) return;
    
    try {
      setLoading(true);
      
      // Fetch NFT holdings from Hiro API
      const response = await fetch(`${STACKS_API}/extended/v1/address/${userAddress}/nft/holdings`);
      const data = await response.json();
      
      // Process NFTs
      const processedNFTs: NFT[] = (data.results || []).map((item: any, index: number) => ({
        id: item.asset_id || index,
        name: item.name || `NFT #${index + 1}`,
        description: item.description || '',
        imageUrl: item.image_uri || `https://via.placeholder.com/300x300/1a1a2e/9333ea?text=NFT`,
        contractAddress: item.contract_id?.split('.')[0] || '',
        contractName: item.contract_id?.split('.')[1] || '',
        rarity: 'common',
        traits: []
      }));
      
      setNfts(processedNFTs);
    } catch (error) {
      console.error('Error fetching NFTs:', error);
      // Mock data for demonstration
      setNfts([
        { id: 1, name: 'ChainPulse Badge #1', description: 'Early adopter badge', imageUrl: 'https://via.placeholder.com/300', contractAddress: BADGE_CONTRACT, contractName: 'pulse-badge-nft', rarity: 'legendary', traits: [{ trait: 'type', value: 'badge' }] },
        { id: 2, name: 'Stacking Pioneer', description: 'For stacking 100+ STX', imageUrl: 'https://via.placeholder.com/300', contractAddress: BADGE_CONTRACT, contractName: 'pulse-badge-nft', rarity: 'rare', traits: [{ trait: 'type', value: 'badge' }] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const connectWallet = () => {
    showConnect({
      appDetails: { name: 'ChainPulse NFT Gallery', icon: 'https://chainpulse.app/icon.png' },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setWalletConnected(true);
        setUserAddress(userData.profile.stxAddress.mainnet);
      },
      userSession,
    });
  };

  const transferNFT = async (nft: NFT) => {
    if (!walletConnected || !userAddress) {
      alert('Please connect your wallet first');
      return;
    }

    const recipient = prompt('Enter recipient address:');
    if (!recipient) return;

    setTxLoading(`transfer-${nft.id}`);
    setTxStatus('Opening wallet...');

    try {
      const { openContractCall } = await import('@stacks/connect');
      
      await openContractCall({
        contractAddress: nft.contractAddress,
        contractName: nft.contractName,
        functionName: 'transfer',
        functionArgs: [
          uintCV(nft.id),
          stringCV(userAddress),
          stringCV(recipient),
        ],
        network: 'mainnet' as const,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Deny,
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
      console.error('Transfer error:', error);
      setTxStatus('Error: ' + (error as Error).message);
      setTxLoading(null);
      setTimeout(() => setTxStatus(null), 5000);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 to-orange-500';
      case 'rare': return 'from-purple-500 to-pink-500';
      case 'uncommon': return 'from-green-500 to-emerald-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (!walletConnected) {
    return (
      <div className="p-6 bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/30 rounded-2xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Image className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">NFT Gallery</h3>
          <p className="text-gray-400 mb-6">View and manage your NFT collection. Connect your wallet to get started.</p>
          <button onClick={connectWallet} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 rounded-xl font-semibold text-white hover:scale-105 transition-transform">
            <Wallet className="w-5 h-5" />
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  const filteredNFTs = selectedFilter === 'all' ? nfts : nfts.filter(n => n.rarity === selectedFilter);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-pink-600/30 to-purple-600/30 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Image className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">NFT Gallery</h3>
              <p className="text-xs text-gray-400">{nfts.length} items</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchNFTs} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all">
              <RefreshCw className={`w-4 h-4 text-gray-300 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <div className="flex rounded-lg overflow-hidden border border-white/20">
              <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-purple-600' : 'bg-white/10'}`}>
                <Grid className="w-4 h-4 text-white" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-purple-600' : 'bg-white/10'}`}>
                <List className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {txStatus && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl shadow-2xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            {txStatus}
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Filters */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {['all', 'legendary', 'rare', 'uncommon', 'common'].map(filter => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap ${
                selectedFilter === filter 
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white' 
                  : 'bg-white/10 text-gray-400 hover:bg-white/20'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading NFTs...</p>
          </div>
        ) : filteredNFTs.length === 0 ? (
          <div className="text-center py-12">
            <Image className="w-16 h-16 mx-auto mb-4 opacity-30 text-gray-500" />
            <p className="text-lg text-gray-400">No NFTs found</p>
            <p className="text-sm text-gray-500 mt-2">Your NFT collection is empty</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {filteredNFTs.map(nft => (
              <div key={nft.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-purple-500/50 transition-all group">
                <div className="aspect-square bg-gradient-to-br from-purple-900/50 to-pink-900/50 relative">
                  <img src={nft.imageUrl} alt={nft.name} className="w-full h-full object-cover" />
                  <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getRarityColor(nft.rarity)} text-white capitalize`}>
                    {nft.rarity}
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-white font-medium text-sm truncate">{nft.name}</p>
                  <p className="text-xs text-gray-400 truncate">{nft.contractName}</p>
                  <button
                    onClick={() => transferNFT(nft)}
                    disabled={txLoading !== null}
                    className="w-full mt-2 p-2 bg-white/10 rounded-lg text-xs text-gray-300 hover:bg-white/20 flex items-center justify-center gap-1 transition-all"
                  >
                    <Send className="w-3 h-3" />
                    Transfer
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredNFTs.map(nft => (
              <div key={nft.id} className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl hover:border-purple-500/50 transition-all">
                <img src={nft.imageUrl} alt={nft.name} className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{nft.name}</p>
                  <p className="text-xs text-gray-400">#{nft.id} • {nft.contractName}</p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getRarityColor(nft.rarity)} text-white capitalize`}>
                  {nft.rarity}
                </div>
                <button
                  onClick={() => transferNFT(nft)}
                  disabled={txLoading !== null}
                  className="p-2 bg-white/10 rounded-lg text-gray-300 hover:bg-white/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
