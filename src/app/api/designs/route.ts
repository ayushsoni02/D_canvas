import { NextRequest, NextResponse } from 'next/server';
import { databaseService, DesignDocument, DesignSearchOptions } from '@/services/databaseService';

// GET /api/designs - Fetch designs for a wallet address
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('walletAddress');
    const searchTerm = searchParams.get('search');
    const tags = searchParams.get('tags')?.split(',').filter(Boolean);
    const isPublic = searchParams.get('isPublic') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sortBy = (searchParams.get('sortBy') as 'created' | 'updated' | 'name') || 'created';
    const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    const options: DesignSearchOptions = {
      walletAddress,
      searchTerm: searchTerm || undefined,
      tags: tags || undefined,
      isPublic: isPublic || undefined,
      limit,
      offset,
      sortBy,
      sortOrder
    };

    const designs = await databaseService.getDesignsByWallet(walletAddress, options);

    return NextResponse.json({
      success: true,
      data: designs,
      count: designs.length
    });

  } catch (error) {
    console.error('Error fetching designs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch designs' },
      { status: 500 }
    );
  }
}

// POST /api/designs - Save a new design
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      walletAddress,
      blobId,
      designName,
      metadata,
      thumbnail,
      tags,
      isPublic = false
    } = body;

    // Validate required fields
    if (!walletAddress || !blobId || !designName || !metadata) {
      return NextResponse.json(
        { error: 'Missing required fields: walletAddress, blobId, designName, metadata' },
        { status: 400 }
      );
    }

    // Check if design with this blobId already exists
    const existingDesign = await databaseService.getDesignByBlobId(blobId);
    if (existingDesign) {
      return NextResponse.json(
        { error: 'Design with this blobId already exists' },
        { status: 409 }
      );
    }

    // Create design document
    const design: Omit<DesignDocument, '_id'> = {
      walletAddress,
      blobId,
      designName,
      metadata: {
        ...metadata,
        created: new Date(metadata.created || Date.now()),
        updated: new Date()
      },
      thumbnail,
      tags: tags || [],
      isPublic
    };

    const savedDesign = await databaseService.saveDesign(design);

    return NextResponse.json({
      success: true,
      data: savedDesign
    }, { status: 201 });

  } catch (error) {
    console.error('Error saving design:', error);
    return NextResponse.json(
      { error: 'Failed to save design' },
      { status: 500 }
    );
  }
}
