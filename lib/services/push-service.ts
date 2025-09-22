import admin from 'firebase-admin';

let firebaseApp: admin.app.App | null = null;

if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      }),
    });
  } catch (error) {
    console.error('Failed to initialize Firebase Admin:', error);
  }
}

export interface PushNotificationData {
  token: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface MultiPushNotificationData {
  tokens: string[];
  title: string;
  body: string;
  data?: Record<string, string>;
}

export class PushService {
  private static isConfigured(): boolean {
    return !!firebaseApp;
  }

  static async sendPushNotification(data: PushNotificationData): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('Firebase not configured. Push notification not sent to:', data.token);
      return false;
    }

    try {
      const message = {
        notification: {
          title: data.title,
          body: data.body,
        },
        data: data.data || {},
        token: data.token,
      };

      const response = await admin.messaging().send(message);
      console.log(`Push notification sent successfully. Message ID: ${response}`);
      return true;
    } catch (error: any) {
      console.error('Failed to send push notification:', error.message);
      
      // Handle invalid token errors
      if (error.code === 'messaging/invalid-registration-token' || 
          error.code === 'messaging/registration-token-not-registered') {
        console.warn('Invalid or unregistered token:', data.token);
        // In a real app, you might want to remove this token from the database
      }
      
      return false;
    }
  }

  static async sendMulticastPushNotification(data: MultiPushNotificationData): Promise<{
    successCount: number;
    failureCount: number;
    responses: any[];
  }> {
    if (!this.isConfigured()) {
      console.warn('Firebase not configured. Multicast push notification not sent.');
      return { successCount: 0, failureCount: data.tokens.length, responses: [] };
    }

    try {
      const message = {
        notification: {
          title: data.title,
          body: data.body,
        },
        data: data.data || {},
        tokens: data.tokens,
      };

      const response = await admin.messaging().sendEachForMulticast(message);
      
      console.log(`Multicast push notification sent. Success: ${response.successCount}, Failure: ${response.failureCount}`);
      
      return {
        successCount: response.successCount,
        failureCount: response.failureCount,
        responses: response.responses,
      };
    } catch (error: any) {
      console.error('Failed to send multicast push notification:', error.message);
      return { successCount: 0, failureCount: data.tokens.length, responses: [] };
    }
  }

  static generateAlertPushNotification(notification: {
    name: string;
    symbol: string;
    currentPrice: number;
    condition: string;
    targetValue: number;
  }): { title: string; body: string; data: Record<string, string> } {
    const symbol = notification.symbol.toUpperCase();
    const conditionText = this.getConditionText(notification.condition, notification.targetValue);
    
    const title = `🚨 ${symbol} Alert`;
    const body = `${notification.name}: $${notification.currentPrice.toLocaleString()} - ${conditionText}`;
    
    const data = {
      symbol: notification.symbol,
      price: notification.currentPrice.toString(),
      condition: notification.condition,
      alertName: notification.name,
    };

    return { title, body, data };
  }

  private static getConditionText(condition: string, targetValue: number): string {
    switch (condition) {
      case 'PRICE_ABOVE':
        return `Above $${targetValue.toLocaleString()}`;
      case 'PRICE_BELOW':
        return `Below $${targetValue.toLocaleString()}`;
      case 'PRICE_CHANGE_PERCENT_UP':
        return `+${targetValue}%`;
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return `-${targetValue}%`;
      case 'VOLUME_SPIKE':
        return `${targetValue}x volume`;
      case 'TECHNICAL_LEVEL_BREAK':
        return `Break $${targetValue.toLocaleString()}`;
      default:
        return condition;
    }
  }

  // Subscribe to a topic
  static async subscribeToTopic(tokens: string[], topic: string): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('Firebase not configured. Topic subscription failed.');
      return false;
    }

    try {
      const response = await admin.messaging().subscribeToTopic(tokens, topic);
      console.log(`Successfully subscribed ${response.successCount} tokens to topic: ${topic}`);
      return response.successCount > 0;
    } catch (error: any) {
      console.error('Failed to subscribe to topic:', error.message);
      return false;
    }
  }

  // Send to a topic
  static async sendToTopic(topic: string, title: string, body: string, data?: Record<string, string>): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('Firebase not configured. Topic message not sent.');
      return false;
    }

    try {
      const message = {
        notification: { title, body },
        data: data || {},
        topic: topic,
      };

      const response = await admin.messaging().send(message);
      console.log(`Message sent to topic ${topic}. Message ID: ${response}`);
      return true;
    } catch (error: any) {
      console.error('Failed to send message to topic:', error.message);
      return false;
    }
  }
}
