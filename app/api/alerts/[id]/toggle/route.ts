import { NextRequest, NextResponse } from 'next/server';
import { AlertsService } from '@/lib/services/alerts';

// Mock auth for development
const getMockSession = () => ({
  user: { id: 'mock-user-id', email: 'user@example.com' }
});

// POST /api/alerts/[id]/toggle - Toggle alert active status
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const alert = await AlertsService.toggleAlert(session.user.id, params.id);
    
    return NextResponse.json({ alert });
  } catch (error) {
    console.error('Error toggling alert:', error);
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Failed to toggle alert' },
      { status: 500 }
    );
  }
}