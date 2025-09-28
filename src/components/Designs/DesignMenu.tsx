'use client';

import React, { useState, useEffect } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useDesigns } from '@/hooks/useDesigns';
import { useWalrus } from '@/hooks/useWalrus';
import { DesignDocument } from '@/services/databaseService';
import DesignManager from './DesignManager';
import { 
  FolderOpen, 
  Plus, 
  Settings, 
  Loader2,
  AlertCircle,
  Wallet
} from 'lucide-react';
import { cn } from '@/utils/helpers';

interface DesignMenuProps {
  onLoadDesign?: (designData: any) => void;
  className?: string;
}

export default function DesignMenu({ onLoadDesign, className }: DesignMenuProps) {
  const currentAccount = useCurrentAccount();
  const { designs, stats, isLoading, error, fetchDesigns, getDesignStats } = useDesigns();
  const { retrieve } = useWalrus();
  
  const [showManager, setShowManager] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const [recentDesigns, setRecentDesigns] = useState<DesignDocument[]>([]);
  const [loadingDesignId, setLoadingDesignId] = useState<string | null>(null);

  const walletAddress = currentAccount?.address || null;
  const isConnected = !!currentAccount;

  // Fetch designs when wallet connects
  useEffect(() => {
    if (walletAddress && isConnected) {
      fetchDesigns(walletAddress);
      getDesignStats(walletAddress);
    }
  }, [walletAddress, isConnected, fetchDesigns, getDesignStats]);

  // Get recent designs (last 5)
  useEffect(() => {
    if (designs.length > 0) {
      const recent = designs
        .sort((a, b) => new Date(b.metadata.created).getTime() - new Date(a.metadata.created).getTime())
        .slice(0, 5);
      setRecentDesigns(recent);
    }
  }, [designs]);

  const handleLoadDesign = async (design: DesignDocument) => {
    if (!onLoadDesign) return;
    
    setLoadingDesignId(design.blobId);
    
    try {
      console.log('🔄 Loading design from Walrus:', design.blobId);
      
      // Retrieve design data from Walrus using the blobId
      const result = await retrieve(design.blobId, walletAddress || undefined);
      
      if (result.data && result.data.designData) {
        console.log('✅ Design data retrieved from Walrus');
        
        // Load the design into canvas
        onLoadDesign(result.data.designData);
        setShowRecent(false);
      } else {
        console.error('❌ No design data found in Walrus result');
      }
    } catch (error) {
      console.error('❌ Failed to load design from Walrus:', error);
    } finally {
      setLoadingDesignId(null);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  if (!isConnected) {
    return (
      <div className={cn("p-4 text-center", className)}>
        <div className="flex items-center justify-center mb-4">
          <Wallet className="w-12 h-12 text-gray-400" />
        </div>
        <p className="text-gray-500 mb-2">Connect your wallet to view designs</p>
        <p className="text-sm text-gray-400">
          Your saved designs will appear here once you connect
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FolderOpen className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">My Designs</h3>
          {stats && (
            <span className="text-sm text-gray-500">
              ({stats.totalDesigns})
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowManager(true)}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="Manage designs"
          >
            <Settings className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setShowRecent(!showRecent)}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              showRecent
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            )}
          >
            {showRecent ? 'Hide' : 'Recent'}
          </button>
        </div>
      </div>

      {/* Recent Designs Dropdown */}
      {showRecent && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <div className="flex items-center justify-center p-8">
              <div className="text-center">
                <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
                <p className="text-sm text-red-600">Failed to load designs</p>
              </div>
            </div>
          ) : recentDesigns.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-2">No designs yet</p>
              <p className="text-sm text-gray-400">
                Create your first design to get started
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {recentDesigns.map((design) => (
                <button
                  key={design.blobId}
                  onClick={() => handleLoadDesign(design)}
                  disabled={loadingDesignId === design.blobId}
                  className={cn(
                    "w-full p-4 text-left transition-colors",
                    loadingDesignId === design.blobId
                      ? "bg-blue-50 cursor-wait"
                      : "hover:bg-gray-50"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    {/* Thumbnail */}
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {design.thumbnail ? (
                        <img
                          src={design.thumbnail}
                          alt={design.designName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <div className="w-6 h-6 bg-gray-200 rounded"></div>
                        </div>
                      )}
                    </div>
                    
                    {/* Design Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900 truncate">
                          {design.designName}
                        </h4>
                        {loadingDesignId === design.blobId && (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {formatDate(design.metadata.created)}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-400">
                          {design.metadata.canvasSize.width} × {design.metadata.canvasSize.height}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">
                          {design.blobId.substring(0, 8)}...
                        </span>
                        {design.metadata.encrypted && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">
                            Encrypted
                          </span>
                        )}
                        {design.isPublic && (
                          <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">
                            Public
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
              
              {/* View All Button */}
              {designs.length > 5 && (
                <div className="p-4 border-t border-gray-200">
                  <button
                    onClick={() => setShowManager(true)}
                    className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View all {designs.length} designs
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      {stats && stats.totalDesigns > 0 && (
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-600">{stats.totalDesigns}</div>
            <div className="text-xs text-blue-500">Total</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-green-600">{stats.encryptedDesigns}</div>
            <div className="text-xs text-green-500">Encrypted</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-purple-600">{stats.publicDesigns}</div>
            <div className="text-xs text-purple-500">Public</div>
          </div>
        </div>
      )}

      {/* Design Manager Modal */}
      <DesignManager
        isOpen={showManager}
        onClose={() => setShowManager(false)}
        walletAddress={walletAddress || ''}
        onLoadDesign={onLoadDesign}
      />
    </div>
  );
}
