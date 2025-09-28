'use client';

import React, { useState, useEffect } from 'react';
import { DesignDocument } from '@/services/databaseService';
import { useDesigns } from '@/hooks/useDesigns';
import { useWalrus } from '@/hooks/useWalrus';
import DesignGallery from './DesignGallery';
import { 
  X, 
  Edit, 
  Save, 
  Tag, 
  Globe, 
  Lock,
  AlertCircle,
  Check
} from 'lucide-react';
import { cn } from '@/utils/helpers';

interface DesignManagerProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
  onLoadDesign?: (designData: any) => void;
  className?: string;
}

interface EditDesignForm {
  designName: string;
  tags: string[];
  isPublic: boolean;
}

export default function DesignManager({
  isOpen,
  onClose,
  walletAddress,
  onLoadDesign,
  className
}: DesignManagerProps) {
  const { updateDesign } = useDesigns();
  const { retrieve } = useWalrus();
  const [editingDesign, setEditingDesign] = useState<DesignDocument | null>(null);
  const [loadingDesignId, setLoadingDesignId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditDesignForm>({
    designName: '',
    tags: [],
    isPublic: false
  });
  const [newTag, setNewTag] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Reset form when editing design changes
  useEffect(() => {
    if (editingDesign) {
      setEditForm({
        designName: editingDesign.designName,
        tags: editingDesign.tags || [],
        isPublic: editingDesign.isPublic
      });
    }
  }, [editingDesign]);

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
        onClose(); // Close the manager modal
      } else {
        console.error('❌ No design data found in Walrus result');
      }
    } catch (error) {
      console.error('❌ Failed to load design from Walrus:', error);
    } finally {
      setLoadingDesignId(null);
    }
  };

  const handleEditDesign = (design: DesignDocument) => {
    setEditingDesign(design);
  };

  const handleSaveEdit = async () => {
    if (!editingDesign) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const updatedDesign = await updateDesign(editingDesign.blobId, {
        designName: editForm.designName,
        tags: editForm.tags,
        isPublic: editForm.isPublic
      });

      if (updatedDesign) {
        setSaveSuccess(true);
        setTimeout(() => {
          setSaveSuccess(false);
          setEditingDesign(null);
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to update design:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingDesign(null);
    setEditForm({
      designName: '',
      tags: [],
      isPublic: false
    });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !editForm.tags.includes(newTag.trim())) {
      setEditForm(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={cn(
        "bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col",
        className
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Design Manager</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Side - Design Gallery */}
          <div className="flex-1 p-6 overflow-y-auto">
            <DesignGallery
              walletAddress={walletAddress}
              onLoadDesign={handleLoadDesign}
              onEditDesign={handleEditDesign}
              loadingDesignId={loadingDesignId}
            />
          </div>

          {/* Right Side - Edit Panel */}
          {editingDesign && (
            <div className="w-96 border-l border-gray-200 p-6 overflow-y-auto">
              <div className="space-y-6">
                {/* Edit Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Edit Design</h3>
                  <button
                    onClick={handleCancelEdit}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Design Preview */}
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  {editingDesign.thumbnail ? (
                    <img
                      src={editingDesign.thumbnail}
                      alt={editingDesign.designName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <div className="w-12 h-12 mx-auto mb-2 bg-gray-200 rounded flex items-center justify-center">
                          <Edit className="w-6 h-6" />
                        </div>
                        <p className="text-sm">No Preview</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Edit Form */}
                <div className="space-y-4">
                  {/* Design Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Design Name
                    </label>
                    <input
                      type="text"
                      value={editForm.designName}
                      onChange={(e) => setEditForm(prev => ({ ...prev, designName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter design name"
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tags
                    </label>
                    <div className="space-y-2">
                      {/* Add Tag Input */}
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Add a tag"
                        />
                        <button
                          onClick={handleAddTag}
                          className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          <Tag className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Tags List */}
                      {editForm.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {editForm.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                            >
                              {tag}
                              <button
                                onClick={() => handleRemoveTag(tag)}
                                className="ml-1 text-gray-400 hover:text-gray-600"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Privacy
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editForm.isPublic}
                          onChange={(e) => setEditForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="ml-3 flex items-center">
                          <Globe className="w-4 h-4 text-green-500 mr-2" />
                          <span className="text-sm text-gray-700">Make this design public</span>
                        </div>
                      </label>
                      <p className="text-xs text-gray-500">
                        Public designs can be discovered and viewed by other users
                      </p>
                    </div>
                  </div>

                  {/* Design Info */}
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Design Information</h4>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Size:</span>
                        <span>{editingDesign.metadata.canvasSize.width} × {editingDesign.metadata.canvasSize.height}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(editingDesign.metadata.created).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Encrypted:</span>
                        <span className="flex items-center">
                          {editingDesign.metadata.encrypted ? (
                            <>
                              <Lock className="w-3 h-3 text-blue-500 mr-1" />
                              Yes
                            </>
                          ) : (
                            'No'
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Blob ID:</span>
                        <span className="font-mono text-xs truncate max-w-32">
                          {editingDesign.blobId}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex space-x-3">
                  <button
                    onClick={handleSaveEdit}
                    disabled={isSaving || !editForm.designName.trim()}
                    className={cn(
                      "flex-1 flex items-center justify-center px-4 py-2 rounded-md font-medium transition-colors",
                      isSaving || !editForm.designName.trim()
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    )}
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Saving...
                      </>
                    ) : saveSuccess ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Saved!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
