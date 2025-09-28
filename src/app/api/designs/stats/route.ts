import { NextRequest, NextResponse } from 'next/server';
import { databaseService } from '@/services/databaseService';

// GET /api/designs/stats - Get design statistics for a wallet
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('walletAddress');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    const stats = await databaseService.getDesignStats(walletAddress);

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error fetching design stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch design statistics' },
      { status: 500 }
    );
  }
}
