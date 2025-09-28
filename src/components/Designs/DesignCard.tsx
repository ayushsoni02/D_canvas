'use client';

import React, { useState } from 'react';
import { DesignDocument } from '@/services/databaseService';
import { 
  Calendar, 
  Eye, 
  Edit, 
  Trash2, 
  Copy, 
  ExternalLink, 
  Lock, 
  Globe,
  Tag,
  MoreVertical,
  Check,
  Loader2
} from 'lucide-react';
import { cn } from '@/utils/helpers';

interface DesignCardProps {
  design: DesignDocument;
  onLoad?: (design: DesignDocument) => void;
  onEdit?: (design: DesignDocument) => void;
  onDelete?: (design: DesignDocument) => void;
  onCopyBlobId?: (blobId: string) => void;
  onViewExplorer?: (blobId: string) => void;
  isLoading?: boolean;
  className?: string;
}

export default function DesignCard({
  design,
  onLoad,
  onEdit,
  onDelete,
  onCopyBlobId,
  onViewExplorer,
  isLoading = false,
  className
}: DesignCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  const handleCopyBlobId = async () => {
    if (onCopyBlobId) {
      onCopyBlobId(design.blobId);
    } else {
      try {
        await navigator.clipboard.writeText(design.blobId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy blob ID:', error);
      }
    }
  };

  const handleViewExplorer = () => {
    if (onViewExplorer) {
      onViewExplorer(design.blobId);
    } else {
      const explorerUrl = `https://suiexplorer.com/object/${design.blobId}?network=testnet`;
      window.open(explorerUrl, '_blank');
    }
  };

  return (
    <div className={cn(
      "group relative bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 hover:shadow-md",
      className
    )}>
      {/* Thumbnail */}
      <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
        {design.thumbnail ? (
          <img
            src={design.thumbnail}
            alt={design.designName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 bg-gray-200 rounded flex items-center justify-center">
                <Eye className="w-6 h-6" />
              </div>
              <p className="text-sm">No Preview</p>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-900 truncate">
              {design.designName}
            </h3>
            <p className="text-sm text-gray-500">
              {formatDate(design.metadata.created)}
            </p>
          </div>
          
          {/* Status indicators */}
          <div className="flex items-center space-x-1 ml-2">
            {design.metadata.encrypted && (
              <Lock className="w-4 h-4 text-blue-500" />
            )}
            {design.isPublic && (
              <Globe className="w-4 h-4 text-green-500" />
            )}
          </div>
        </div>

        {/* Metadata */}
        <div className="space-y-1 mb-3">
          <div className="flex items-center text-xs text-gray-500">
            <span className="w-16">Size:</span>
            <span>{design.metadata.canvasSize.width} × {design.metadata.canvasSize.height}</span>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <span className="w-16">Wallet:</span>
            <span className="truncate">{design.metadata.walletName}</span>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <span className="w-16">Type:</span>
            <span>{design.metadata.type}</span>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <span className="w-16">Created:</span>
            <span>{formatDate(design.metadata.created)}</span>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <span className="w-16">Blob ID:</span>
            <span className="font-mono text-xs truncate max-w-24" title={design.blobId}>
              {design.blobId.substring(0, 8)}...
            </span>
          </div>
        </div>

        {/* Tags */}
        {design.tags && design.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {design.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600"
              >
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </span>
            ))}
            {design.tags.length > 3 && (
              <span className="text-xs text-gray-500">
                +{design.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onLoad?.(design)}
              disabled={isLoading}
              className={cn(
                "inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                isLoading
                  ? "text-blue-600 bg-blue-100 cursor-wait"
                  : "text-white bg-blue-600 hover:bg-blue-700"
              )}
            >
              {isLoading ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Eye className="w-3 h-3 mr-1" />
              )}
              {isLoading ? 'Loading...' : 'Load'}
            </button>
            
            <button
              onClick={handleCopyBlobId}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 mr-1" />
                  Copy ID
                </>
              )}
            </button>
          </div>

          {/* More actions menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-8 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                <div className="py-1">
                  <button
                    onClick={() => {
                      onEdit?.(design);
                      setShowMenu(false);
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Edit className="w-4 h-4 mr-3" />
                    Edit Details
                  </button>
                  
                  <button
                    onClick={() => {
                      handleViewExplorer();
                      setShowMenu(false);
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <ExternalLink className="w-4 h-4 mr-3" />
                    View on Explorer
                  </button>
                  
                  <button
                    onClick={() => {
                      onDelete?.(design);
                      setShowMenu(false);
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-3" />
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blob ID (hidden, for debugging) */}
      <div className="px-4 pb-2">
        <p className="text-xs text-gray-400 font-mono truncate">
          {design.blobId}
        </p>
      </div>
    </div>
  );
}
