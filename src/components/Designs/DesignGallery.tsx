'use client';

import React, { useState, useEffect } from 'react';
import { DesignDocument } from '@/services/databaseService';
import { useDesigns } from '@/hooks/useDesigns';
import DesignCard from './DesignCard';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Plus, 
  RefreshCw,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { cn } from '@/utils/helpers';

interface DesignGalleryProps {
  walletAddress: string;
  onLoadDesign?: (design: DesignDocument) => void;
  onEditDesign?: (design: DesignDocument) => void;
  onDeleteDesign?: (design: DesignDocument) => void;
  loadingDesignId?: string | null;
  className?: string;
}

export default function DesignGallery({
  walletAddress,
  onLoadDesign,
  onEditDesign,
  onDeleteDesign,
  loadingDesignId,
  className
}: DesignGalleryProps) {
  const {
    designs,
    stats,
    isLoading,
    error,
    fetchDesigns,
    deleteDesign,
    refreshDesigns
  } = useDesigns();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'created' | 'updated' | 'name'>('created');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [showPublicOnly, setShowPublicOnly] = useState(false);

  // Fetch designs when wallet address changes
  useEffect(() => {
    if (walletAddress) {
      fetchDesigns(walletAddress, {
        searchTerm: searchTerm || undefined,
        sortBy,
        sortOrder,
        isPublic: showPublicOnly || undefined
      });
    }
  }, [walletAddress, searchTerm, sortBy, sortOrder, showPublicOnly, fetchDesigns]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleSortChange = (newSortBy: 'created' | 'updated' | 'name') => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  const handleDeleteDesign = async (design: DesignDocument) => {
    if (window.confirm(`Are you sure you want to delete "${design.designName}"?`)) {
      const success = await deleteDesign(design.blobId);
      if (success && onDeleteDesign) {
        onDeleteDesign(design);
      }
    }
  };

  const handleCopyBlobId = async (blobId: string) => {
    try {
      await navigator.clipboard.writeText(blobId);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy blob ID:', error);
    }
  };

  const handleViewExplorer = (blobId: string) => {
    const explorerUrl = `https://suiexplorer.com/object/${blobId}?network=testnet`;
    window.open(explorerUrl, '_blank');
  };

  if (!walletAddress) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>Please connect your wallet to view your designs</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Designs</h2>
          {stats && (
            <p className="text-sm text-gray-500 mt-1">
              {stats.totalDesigns} designs • {stats.encryptedDesigns} encrypted • {stats.publicDesigns} public
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={refreshDesigns}
            disabled={isLoading}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
          </button>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-2 rounded-md transition-colors",
              showFilters 
                ? "bg-blue-100 text-blue-600" 
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search designs..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort by
                </label>
                <div className="flex space-x-2">
                  {(['created', 'updated', 'name'] as const).map((option) => (
                    <button
                      key={option}
                      onClick={() => handleSortChange(option)}
                      className={cn(
                        "px-3 py-1 text-sm rounded-md transition-colors",
                        sortBy === option
                          ? "bg-blue-100 text-blue-700"
                          : "bg-white text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                      {sortBy === option && (
                        <span className="ml-1">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Public Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visibility
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showPublicOnly}
                    onChange={(e) => setShowPublicOnly(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Public only</span>
                </label>
              </div>

              {/* View Mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  View
                </label>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "p-2 rounded-md transition-colors",
                      viewMode === 'grid'
                        ? "bg-blue-100 text-blue-600"
                        : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      "p-2 rounded-md transition-colors",
                      viewMode === 'list'
                        ? "bg-blue-100 text-blue-600"
                        : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-blue-600" />
            <p className="text-gray-500">Loading designs...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
            <p className="text-red-600 mb-2">Failed to load designs</p>
            <p className="text-sm text-gray-500">{error}</p>
            <button
              onClick={refreshDesigns}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : designs.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-2">No designs found</p>
            <p className="text-sm text-gray-400">
              {searchTerm ? 'Try adjusting your search terms' : 'Create your first design to get started'}
            </p>
          </div>
        </div>
      ) : (
        <div className={cn(
          "grid gap-6",
          viewMode === 'grid' 
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "grid-cols-1"
        )}>
          {designs.map((design) => (
            <DesignCard
              key={design.blobId}
              design={design}
              onLoad={onLoadDesign}
              onEdit={onEditDesign}
              onDelete={handleDeleteDesign}
              onCopyBlobId={handleCopyBlobId}
              onViewExplorer={handleViewExplorer}
              isLoading={loadingDesignId === design.blobId}
              className={viewMode === 'list' ? 'flex' : ''}
            />
          ))}
        </div>
      )}
    </div>
  );
}
