import { NextResponse } from 'next/server';
import { mockAPI } from '@/lib/mock-api';

export async function GET() {
  try {
    const portfolio = await mockAPI.getPortfolio('user-1');
    return NextResponse.json(portfolio);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch portfolio' },
      { status: 500 }
    );
  }
}
