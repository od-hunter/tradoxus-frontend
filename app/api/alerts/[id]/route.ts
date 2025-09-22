import { NextRequest, NextResponse } from 'next/server';
import { AlertsService } from '@/lib/services/alerts';
import { UpdateAlertRequest } from '@/lib/types/alerts';
// Mock auth for development
const getMockSession = () => ({
  user: { id: 'mock-user-id', email: 'user@example.com' }
});

// GET /api/alerts/[id] - Get specific alert
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const alerts = await AlertsService.getUserAlerts(session.user.id);
    const alert = alerts.find(a => a.id === params.id);
    
    if (!alert) {
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    return NextResponse.json({ alert });
  } catch (error) {
    console.error('Error fetching alert:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alert' },
      { status: 500 }
    );
  }
}

// PUT /api/alerts/[id] - Update alert
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: UpdateAlertRequest = await request.json();
    body.id = params.id;

    const alert = await AlertsService.updateAlert(session.user.id, body)
    
    return NextResponse.json({ alert });
  } catch (error) {
    console.error('Error updating alert:', error);
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Failed to update alert' },
      { status: 500 }
    );
  }
}

// DELETE /api/alerts/[id] - Delete alert
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const success = await AlertsService.deleteAlert(session.user.id, params.id);
    
    if (!success) {
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    // Remove from monitoring system
    // Alert monitoring is handled by binance-alerts-server.ts
    // No need to refresh as it queries the database directly
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting alert:', error);
    return NextResponse.json(
      { error: 'Failed to delete alert' },
      { status: 500 }
    );
  }
}
