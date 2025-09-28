import { NextRequest, NextResponse } from 'next/server';
import { databaseService } from '@/services/databaseService';

// GET /api/designs/search - Search public designs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!searchTerm) {
      return NextResponse.json(
        { error: 'Search term is required' },
        { status: 400 }
      );
    }

    const designs = await databaseService.searchPublicDesigns(searchTerm, limit);

    return NextResponse.json({
      success: true,
      data: designs,
      count: designs.length
    });

  } catch (error) {
    console.error('Error searching designs:', error);
    return NextResponse.json(
      { error: 'Failed to search designs' },
      { status: 500 }
    );
  }
}
