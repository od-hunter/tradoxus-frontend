import { NextResponse } from 'next/server';
import { mockAPI } from '@/lib/mock-api';

export async function GET() {
  try {
    const alerts = await mockAPI.getAlerts('user-1', true);
    return NextResponse.json(alerts);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const alert = await mockAPI.createAlert('user-1', body);
    return NextResponse.json(alert, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}
