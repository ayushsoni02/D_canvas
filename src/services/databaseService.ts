import { MongoClient, Db, Collection, ObjectId } from 'mongodb';

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB_NAME || 'decentralized-canva';

// Design document interface
export interface DesignDocument {
  _id?: ObjectId;
  walletAddress: string;
  blobId: string;
  designName: string;
  metadata: {
    created: Date;
    updated: Date;
    encrypted: boolean;
    walletName: string;
    walletType: string;
    canvasSize: {
      width: number;
      height: number;
    };
    version: string;
    type: string;
  };
  thumbnail?: string; // Base64 encoded thumbnail
  tags?: string[];
  isPublic: boolean;
}

// Search and filter options
export interface DesignSearchOptions {
  walletAddress: string;
  searchTerm?: string;
  tags?: string[];
  isPublic?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'created' | 'updated' | 'name';
  sortOrder?: 'asc' | 'desc';
}

// Database service class
export class DatabaseService {
  private client: MongoClient;
  private db: Db | null = null;
  private designsCollection: Collection<DesignDocument> | null = null;

  constructor() {
    this.client = new MongoClient(MONGODB_URI);
  }

  // Connect to database
  async connect(): Promise<void> {
    try {
      await this.client.connect();
      this.db = this.client.db(DB_NAME);
      this.designsCollection = this.db.collection<DesignDocument>('designs');
      
      // Create indexes for better performance
      await this.createIndexes();
      
      console.log('✅ Connected to MongoDB database');
    } catch (error) {
      console.error('❌ Failed to connect to MongoDB:', error);
      throw error;
    }
  }

  // Ensure database is connected
  private async ensureConnected(): Promise<void> {
    if (!this.db || !this.designsCollection) {
      await this.connect();
    }
  }

  // Create database indexes
  private async createIndexes(): Promise<void> {
    if (!this.designsCollection) return;

    try {
      // Index on walletAddress for fast queries
      await this.designsCollection.createIndex({ walletAddress: 1 });
      
      // Index on blobId for unique lookups
      await this.designsCollection.createIndex({ blobId: 1 }, { unique: true });
      
      // Index on designName for text search
      await this.designsCollection.createIndex({ designName: 'text' });
      
      // Index on tags for filtering
      await this.designsCollection.createIndex({ tags: 1 });
      
      // Index on created date for sorting
      await this.designsCollection.createIndex({ 'metadata.created': -1 });
      
      console.log('✅ Database indexes created');
    } catch (error) {
      console.error('❌ Failed to create indexes:', error);
    }
  }

  // Save a new design
  async saveDesign(design: Omit<DesignDocument, '_id'>): Promise<DesignDocument> {
    await this.ensureConnected();
    
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const result = await this.designsCollection.insertOne(design);
      const savedDesign = await this.designsCollection.findOne({ _id: result.insertedId });
      
      if (!savedDesign) {
        throw new Error('Failed to retrieve saved design');
      }

      console.log(`✅ Design saved: ${savedDesign.designName} (${savedDesign.blobId})`);
      return savedDesign;
    } catch (error) {
      console.error('❌ Failed to save design:', error);
      throw error;
    }
  }

  // Get all designs for a wallet address
  async getDesignsByWallet(walletAddress: string, options?: Partial<DesignSearchOptions>): Promise<DesignDocument[]> {
    await this.ensureConnected();
    
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const query: any = { walletAddress };
      
      // Apply search filters
      if (options?.searchTerm) {
        query.$or = [
          { designName: { $regex: options.searchTerm, $options: 'i' } },
          { tags: { $in: [new RegExp(options.searchTerm, 'i')] } }
        ];
      }

      if (options?.tags && options.tags.length > 0) {
        query.tags = { $in: options.tags };
      }

      if (options?.isPublic !== undefined) {
        query.isPublic = options.isPublic;
      }

      // Build sort object
      const sort: any = {};
      const sortBy = options?.sortBy || 'created';
      const sortOrder = options?.sortOrder || 'desc';
      
      if (sortBy === 'created' || sortBy === 'updated') {
        sort[`metadata.${sortBy}`] = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      }

      // Execute query with pagination
      const limit = options?.limit || 50;
      const offset = options?.offset || 0;

      const designs = await this.designsCollection
        .find(query)
        .sort(sort)
        .skip(offset)
        .limit(limit)
        .toArray();

      console.log(`✅ Found ${designs.length} designs for wallet: ${walletAddress}`);
      return designs;
    } catch (error) {
      console.error('❌ Failed to get designs by wallet:', error);
      throw error;
    }
  }

  // Get a specific design by blobId
  async getDesignByBlobId(blobId: string): Promise<DesignDocument | null> {
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const design = await this.designsCollection.findOne({ blobId });
      return design;
    } catch (error) {
      console.error('❌ Failed to get design by blobId:', error);
      throw error;
    }
  }

  // Update design metadata
  async updateDesign(blobId: string, updates: Partial<DesignDocument>): Promise<DesignDocument | null> {
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      // Add updated timestamp
      const updateData = {
        ...updates,
        'metadata.updated': new Date()
      };

      const result = await this.designsCollection.findOneAndUpdate(
        { blobId },
        { $set: updateData },
        { returnDocument: 'after' }
      );

      if (result) {
        console.log(`✅ Design updated: ${blobId}`);
      }

      return result;
    } catch (error) {
      console.error('❌ Failed to update design:', error);
      throw error;
    }
  }

  // Delete design
  async deleteDesign(blobId: string): Promise<boolean> {
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const result = await this.designsCollection.deleteOne({ blobId });
      const deleted = result.deletedCount > 0;
      
      if (deleted) {
        console.log(`✅ Design deleted: ${blobId}`);
      }

      return deleted;
    } catch (error) {
      console.error('❌ Failed to delete design:', error);
      throw error;
    }
  }

  // Get design statistics for a wallet
  async getDesignStats(walletAddress: string): Promise<{
    totalDesigns: number;
    encryptedDesigns: number;
    publicDesigns: number;
    totalSize: number;
    lastCreated?: Date;
  }> {
    await this.ensureConnected();
    
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const pipeline = [
        { $match: { walletAddress } },
        {
          $group: {
            _id: null,
            totalDesigns: { $sum: 1 },
            encryptedDesigns: {
              $sum: { $cond: [{ $eq: ['$metadata.encrypted', true] }, 1, 0] }
            },
            publicDesigns: {
              $sum: { $cond: [{ $eq: ['$isPublic', true] }, 1, 0] }
            },
            lastCreated: { $max: '$metadata.created' }
          }
        }
      ];

      const result = await this.designsCollection.aggregate(pipeline).toArray();
      const stats = result[0] || {
        totalDesigns: 0,
        encryptedDesigns: 0,
        publicDesigns: 0,
        lastCreated: null
      };

      return {
        totalDesigns: stats.totalDesigns || 0,
        encryptedDesigns: stats.encryptedDesigns || 0,
        publicDesigns: stats.publicDesigns || 0,
        totalSize: 0, // This would require additional calculation
        lastCreated: stats.lastCreated || undefined
      };
    } catch (error) {
      console.error('❌ Failed to get design stats:', error);
      throw error;
    }
  }

  // Search designs across all wallets (for public designs)
  async searchPublicDesigns(searchTerm: string, limit: number = 20): Promise<DesignDocument[]> {
    if (!this.designsCollection) {
      throw new Error('Database not connected');
    }

    try {
      const designs = await this.designsCollection
        .find({
          isPublic: true,
          $or: [
            { designName: { $regex: searchTerm, $options: 'i' } },
            { tags: { $in: [new RegExp(searchTerm, 'i')] } }
          ]
        })
        .sort({ 'metadata.created': -1 })
        .limit(limit)
        .toArray();

      return designs;
    } catch (error) {
      console.error('❌ Failed to search public designs:', error);
      throw error;
    }
  }

  // Close database connection
  async disconnect(): Promise<void> {
    try {
      await this.client.close();
      console.log('✅ Disconnected from MongoDB');
    } catch (error) {
      console.error('❌ Failed to disconnect from MongoDB:', error);
    }
  }
}

// Create singleton instance
export const databaseService = new DatabaseService();

// Initialize connection on import
if (typeof window === 'undefined') {
  // Don't initialize on import to avoid blocking
  // Connection will be established on first use
}
