import { NextResponse } from 'next/server';
import { mockAPI } from '@/lib/mock-api';

export async function GET() {
  try {
    const stocks = await mockAPI.getStocks();
    return NextResponse.json(stocks);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch stocks' },
      { status: 500 }
    );
  }
}
