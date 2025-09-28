import { useState, useEffect, useCallback } from 'react';
import { DesignDocument, DesignSearchOptions } from '@/services/databaseService';

interface DesignStats {
  totalDesigns: number;
  encryptedDesigns: number;
  publicDesigns: number;
  totalSize: number;
  lastCreated?: Date;
}

interface UseDesignsReturn {
  // State
  designs: DesignDocument[];
  stats: DesignStats | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchDesigns: (walletAddress: string, options?: Partial<DesignSearchOptions>) => Promise<void>;
  saveDesign: (design: Omit<DesignDocument, '_id'>) => Promise<DesignDocument | null>;
  updateDesign: (blobId: string, updates: Partial<DesignDocument>) => Promise<DesignDocument | null>;
  deleteDesign: (blobId: string) => Promise<boolean>;
  getDesignStats: (walletAddress: string) => Promise<void>;
  searchPublicDesigns: (searchTerm: string, limit?: number) => Promise<DesignDocument[]>;
  refreshDesigns: () => Promise<void>;
  
  // Utility
  getDesignByBlobId: (blobId: string) => DesignDocument | null;
}

export function useDesigns(): UseDesignsReturn {
  const [designs, setDesigns] = useState<DesignDocument[]>([]);
  const [stats, setStats] = useState<DesignStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentWalletAddress, setCurrentWalletAddress] = useState<string | null>(null);
  const [currentOptions, setCurrentOptions] = useState<Partial<DesignSearchOptions> | null>(null);

  // Fetch designs for a wallet
  const fetchDesigns = useCallback(async (
    walletAddress: string, 
    options?: Partial<DesignSearchOptions>
  ) => {
    if (!walletAddress) return;

    setIsLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        walletAddress,
        ...(options?.searchTerm && { search: options.searchTerm }),
        ...(options?.tags && options.tags.length > 0 && { tags: options.tags.join(',') }),
        ...(options?.isPublic !== undefined && { isPublic: options.isPublic.toString() }),
        ...(options?.limit && { limit: options.limit.toString() }),
        ...(options?.offset && { offset: options.offset.toString() }),
        ...(options?.sortBy && { sortBy: options.sortBy }),
        ...(options?.sortOrder && { sortOrder: options.sortOrder })
      });

      const response = await fetch(`/api/designs?${queryParams}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch designs');
      }

      setDesigns(data.data || []);
      setCurrentWalletAddress(walletAddress);
      setCurrentOptions(options || null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch designs';
      setError(errorMessage);
      console.error('Error fetching designs:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save a new design
  const saveDesign = useCallback(async (design: Omit<DesignDocument, '_id'>): Promise<DesignDocument | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/designs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(design),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save design');
      }

      // Add the new design to the current list
      setDesigns(prev => [data.data, ...prev]);
      
      return data.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save design';
      setError(errorMessage);
      console.error('Error saving design:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update a design
  const updateDesign = useCallback(async (
    blobId: string, 
    updates: Partial<DesignDocument>
  ): Promise<DesignDocument | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/designs/${blobId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update design');
      }

      // Update the design in the current list
      setDesigns(prev => 
        prev.map(design => 
          design.blobId === blobId ? data.data : design
        )
      );

      return data.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update design';
      setError(errorMessage);
      console.error('Error updating design:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Delete a design
  const deleteDesign = useCallback(async (blobId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/designs/${blobId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete design');
      }

      // Remove the design from the current list
      setDesigns(prev => prev.filter(design => design.blobId !== blobId));

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete design';
      setError(errorMessage);
      console.error('Error deleting design:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get design statistics
  const getDesignStats = useCallback(async (walletAddress: string) => {
    if (!walletAddress) return;

    try {
      const response = await fetch(`/api/designs/stats?walletAddress=${walletAddress}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch design stats');
      }

      setStats(data.data);
    } catch (err) {
      console.error('Error fetching design stats:', err);
    }
  }, []);

  // Search public designs
  const searchPublicDesigns = useCallback(async (
    searchTerm: string, 
    limit: number = 20
  ): Promise<DesignDocument[]> => {
    try {
      const response = await fetch(`/api/designs/search?q=${encodeURIComponent(searchTerm)}&limit=${limit}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search designs');
      }

      return data.data || [];
    } catch (err) {
      console.error('Error searching designs:', err);
      return [];
    }
  }, []);

  // Refresh current designs
  const refreshDesigns = useCallback(async () => {
    if (currentWalletAddress) {
      await fetchDesigns(currentWalletAddress, currentOptions || undefined);
    }
  }, [currentWalletAddress, currentOptions, fetchDesigns]);

  // Get design by blobId from current list
  const getDesignByBlobId = useCallback((blobId: string): DesignDocument | null => {
    return designs.find(design => design.blobId === blobId) || null;
  }, [designs]);

  return {
    designs,
    stats,
    isLoading,
    error,
    fetchDesigns,
    saveDesign,
    updateDesign,
    deleteDesign,
    getDesignStats,
    searchPublicDesigns,
    refreshDesigns,
    getDesignByBlobId
  };
}
