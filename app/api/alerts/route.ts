import { NextRequest, NextResponse } from 'next/server';
import { AlertsService } from '@/lib/services/alerts';
import { CreateAlertRequest } from '@/lib/types/alerts';
// Mock auth for development
const getMockSession = () => ({
  user: { id: 'mock-user-id', email: 'user@example.com' }
});

// GET /api/alerts - Get user's alerts
export async function GET(request: NextRequest) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';

    const alerts = await AlertsService.getUserAlerts(session.user.id, activeOnly);
    
    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

// POST /api/alerts - Create new alert
export async function POST(request: NextRequest) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: CreateAlertRequest = await request.json();
    
    // Validate required fields
    if (!body.symbol || !body.name || !body.condition || body.value === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate delivery methods
    if (!body.deliveryMethods || body.deliveryMethods.length === 0) {
      return NextResponse.json(
        { error: 'At least one delivery method is required' },
        { status: 400 }
      );
    }

    const alert = await AlertsService.createAlert(session.user.id, body);
    
    // TODO: Add to monitoring system (currently handled by binance-alerts-server.js)
    // The alert monitor will pick up new alerts on its next refresh cycle
    
    return NextResponse.json({ alert }, { status: 201 });
  } catch (error) {
    console.error('Error creating alert:', error);
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}
