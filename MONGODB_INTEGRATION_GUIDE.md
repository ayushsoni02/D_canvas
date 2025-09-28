# MongoDB Database Integration Guide

## Overview

This guide explains the MongoDB database integration implemented in the Decentralized Canva project. The database stores design metadata and blobId relationships, allowing users to manage and retrieve their saved designs based on their wallet address.

## 🎯 **Features Implemented**

### ✅ **Database Schema**
- **Design Document**: Stores wallet address, blobId, design metadata, and user preferences
- **Indexes**: Optimized for fast queries by wallet address, blobId, and search terms
- **Metadata**: Includes creation date, encryption status, canvas size, wallet info, and tags

### ✅ **API Endpoints**
- `GET /api/designs` - Fetch designs for a wallet address with filtering and pagination
- `POST /api/designs` - Save a new design with metadata
- `GET /api/designs/[blobId]` - Get specific design by blobId
- `PUT /api/designs/[blobId]` - Update design metadata
- `DELETE /api/designs/[blobId]` - Delete design record
- `GET /api/designs/stats` - Get design statistics for a wallet
- `GET /api/designs/search` - Search public designs

### ✅ **UI Components**
- **DesignMenu**: Quick access to recent designs in the property panel
- **DesignGallery**: Full design management interface with search and filtering
- **DesignManager**: Modal for editing design details, tags, and privacy settings
- **DesignCard**: Individual design display with actions and metadata

### ✅ **Auto-Save Integration**
- Automatically stores design metadata in database when saving to Walrus
- Graceful fallback if database save fails (Walrus save still succeeds)
- Captures wallet address, design name, and metadata during save

## 🏗️ **Architecture**

### **Database Service** (`src/services/databaseService.ts`)
```typescript
interface DesignDocument {
  _id?: ObjectId;
  walletAddress: string;        // User's wallet address
  blobId: string;              // Walrus blob ID
  designName: string;          // User-friendly name
  metadata: {
    created: Date;
    updated: Date;
    encrypted: boolean;
    walletName: string;
    walletType: string;
    canvasSize: { width: number; height: number };
    version: string;
    type: string;
  };
  thumbnail?: string;          // Base64 thumbnail (optional)
  tags?: string[];            // User-defined tags
  isPublic: boolean;          // Privacy setting
}
```

### **Custom Hook** (`src/hooks/useDesigns.ts`)
- Manages design state and API calls
- Provides CRUD operations for designs
- Handles loading states and error management
- Integrates with wallet connection events

### **API Routes** (`src/app/api/designs/`)
- RESTful API for design management
- Input validation and error handling
- Pagination and search capabilities
- Statistics and analytics endpoints

## 🚀 **Setup Instructions**

### **1. Environment Configuration**
Add to your `.env.local` file:
```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=decentralized-canva
```

### **2. MongoDB Setup**
**Option A: Local MongoDB**
```bash
# Install MongoDB locally
brew install mongodb/brew/mongodb-community
# Start MongoDB
brew services start mongodb/brew/mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string and update `MONGODB_URI`
4. Whitelist your IP address

### **3. Database Initialization**
The database service automatically:
- Connects to MongoDB on startup
- Creates the `designs` collection
- Sets up indexes for optimal performance
- Handles connection errors gracefully

## 📱 **User Experience**

### **Design Management Flow**
1. **Connect Wallet**: User connects their Sui wallet
2. **Auto-Fetch**: System automatically loads user's designs
3. **Quick Access**: Recent designs shown in property panel
4. **Full Management**: Click to open design manager for full control

### **Save Flow**
1. **Create Design**: User creates design on canvas
2. **Save to Walrus**: Design saved to decentralized storage
3. **Auto-Database Save**: Metadata automatically stored in MongoDB
4. **Immediate Access**: Design appears in user's design list

### **Load Flow**
1. **Browse Designs**: User views their design gallery
2. **Select Design**: Click on design card
3. **Load from Walrus**: Design data retrieved from Walrus using blobId
4. **Apply to Canvas**: Design loaded into canvas editor

## 🔧 **Key Features**

### **Search & Filtering**
- Search by design name or tags
- Filter by privacy setting (public/private)
- Sort by creation date, update date, or name
- Pagination for large design collections

### **Design Organization**
- Custom tags for categorization
- Public/private visibility settings
- Design metadata and statistics
- Thumbnail generation (future enhancement)

### **Wallet Integration**
- Automatic design fetching on wallet connection
- Wallet-specific design isolation
- Address-based design ownership
- Seamless wallet switching support

## 🛡️ **Security & Privacy**

### **Data Protection**
- Wallet addresses are the primary identifier
- No sensitive design data stored in database
- Only metadata and blobIds stored
- Actual design data remains in Walrus (decentralized)

### **Access Control**
- Designs are private by default
- Public designs can be discovered by others
- Wallet-based ownership verification
- No cross-wallet data access

## 📊 **Analytics & Statistics**

### **Design Stats**
- Total designs per wallet
- Encrypted vs unencrypted count
- Public vs private count
- Last created design date
- Storage usage (future enhancement)

### **Performance Metrics**
- Query response times
- Database connection health
- Error rates and fallback handling
- User engagement metrics

## 🔮 **Future Enhancements**

### **Planned Features**
- **Thumbnail Generation**: Automatic canvas preview generation
- **Design Sharing**: Share designs via public links
- **Collaboration**: Multi-user design editing
- **Version History**: Track design changes over time
- **Export Options**: Bulk export designs
- **Backup & Sync**: Cross-device design synchronization

### **Advanced Features**
- **AI-Powered Search**: Semantic search using AI
- **Design Templates**: Pre-made design templates
- **Team Workspaces**: Organization-level design management
- **Analytics Dashboard**: Usage and performance insights

## 🐛 **Troubleshooting**

### **Common Issues**

**Database Connection Failed**
- Check MongoDB is running
- Verify connection string in environment variables
- Check network connectivity

**Designs Not Loading**
- Verify wallet is connected
- Check browser console for errors
- Ensure API routes are accessible

**Save Failures**
- Check Walrus connection
- Verify wallet has sufficient SUI for transactions
- Check database connectivity

### **Debug Mode**
Enable debug logging by setting:
```bash
NEXT_PUBLIC_DEBUG=true
```

## 📝 **API Reference**

### **Design Endpoints**

#### `GET /api/designs`
Fetch designs for a wallet address.

**Query Parameters:**
- `walletAddress` (required): Wallet address to fetch designs for
- `search`: Search term for design name or tags
- `tags`: Comma-separated list of tags to filter by
- `isPublic`: Filter by public/private status
- `limit`: Number of designs to return (default: 50)
- `offset`: Number of designs to skip (default: 0)
- `sortBy`: Sort field (created, updated, name)
- `sortOrder`: Sort direction (asc, desc)

#### `POST /api/designs`
Save a new design.

**Request Body:**
```json
{
  "walletAddress": "0x...",
  "blobId": "0x...",
  "designName": "My Design",
  "metadata": { ... },
  "thumbnail": "base64...",
  "tags": ["tag1", "tag2"],
  "isPublic": false
}
```

#### `GET /api/designs/stats`
Get design statistics for a wallet.

**Query Parameters:**
- `walletAddress` (required): Wallet address to get stats for

**Response:**
```json
{
  "success": true,
  "data": {
    "totalDesigns": 10,
    "encryptedDesigns": 5,
    "publicDesigns": 2,
    "totalSize": 0,
    "lastCreated": "2024-01-01T00:00:00.000Z"
  }
}
```

## 🎉 **Conclusion**

The MongoDB integration provides a robust foundation for design management in the Decentralized Canva application. It enables users to organize, search, and manage their designs while maintaining the decentralized nature of the actual design data storage in Walrus.

The system is designed to be scalable, secure, and user-friendly, with comprehensive error handling and graceful fallbacks to ensure a smooth user experience even when database operations fail.
