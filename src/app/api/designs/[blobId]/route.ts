import { NextRequest, NextResponse } from 'next/server';
import { databaseService } from '@/services/databaseService';

// GET /api/designs/[blobId] - Get a specific design by blobId
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ blobId: string }> }
) {
  try {
    const { blobId } = await params;

    if (!blobId) {
      return NextResponse.json(
        { error: 'BlobId is required' },
        { status: 400 }
      );
    }

    const design = await databaseService.getDesignByBlobId(blobId);

    if (!design) {
      return NextResponse.json(
        { error: 'Design not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: design
    });

  } catch (error) {
    console.error('Error fetching design:', error);
    return NextResponse.json(
      { error: 'Failed to fetch design' },
      { status: 500 }
    );
  }
}

// PUT /api/designs/[blobId] - Update a design
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ blobId: string }> }
) {
  try {
    const { blobId } = await params;
    const body = await request.json();

    if (!blobId) {
      return NextResponse.json(
        { error: 'BlobId is required' },
        { status: 400 }
      );
    }

    // Remove fields that shouldn't be updated directly
    const { _id, walletAddress, blobId: _blobId, ...updates } = body;

    const updatedDesign = await databaseService.updateDesign(blobId, updates);

    if (!updatedDesign) {
      return NextResponse.json(
        { error: 'Design not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedDesign
    });

  } catch (error) {
    console.error('Error updating design:', error);
    return NextResponse.json(
      { error: 'Failed to update design' },
      { status: 500 }
    );
  }
}

// DELETE /api/designs/[blobId] - Delete a design
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ blobId: string }> }
) {
  try {
    const { blobId } = await params;

    if (!blobId) {
      return NextResponse.json(
        { error: 'BlobId is required' },
        { status: 400 }
      );
    }

    const deleted = await databaseService.deleteDesign(blobId);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Design not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Design deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting design:', error);
    return NextResponse.json(
      { error: 'Failed to delete design' },
      { status: 500 }
    );
  }
}
