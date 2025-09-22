import { NextRequest, NextResponse } from 'next/server';
import { AlertsService } from '@/lib/services/alerts';
// Mock auth for development
const getMockSession = () => ({
  user: { id: 'mock-user-id', email: 'user@example.com' }
});

// GET /api/alerts/stats - Get alert statistics
export async function GET(request: NextRequest) {
  try {
    const session = getMockSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stats = await AlertsService.getAlertStats(session.user.id);
    const recentTriggers = await AlertsService.getRecentTriggers(session.user.id, 5);
    
    return NextResponse.json({ 
      stats,
      recentTriggers 
    });
  } catch (error) {
    console.error('Error fetching alert stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alert statistics' },
      { status: 500 }
    );
  }
}
