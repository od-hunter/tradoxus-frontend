import { NextRequest, NextResponse } from 'next/server';

// Simple mock auth for development
export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    user: { id: 'mock-user-id', email: 'user@example.com' },
    session: { user: { id: 'mock-user-id', email: 'user@example.com' } }
  });
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    user: { id: 'mock-user-id', email: 'user@example.com' },
    session: { user: { id: 'mock-user-id', email: 'user@example.com' } }
  });
}
