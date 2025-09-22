import twilio from 'twilio';

// Initialize Twilio
let twilioClient: twilio.Twilio | null = null;

if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

export interface SMSNotificationData {
  to: string;
  body: string;
}

export class SMSService {
  private static isConfigured(): boolean {
    return !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && twilioClient);
  }

  static async sendSMS(data: SMSNotificationData): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('Twilio not configured. SMS not sent to:', data.to);
      return false;
    }

    try {
      const message = await twilioClient!.messages.create({
        body: data.body,
        from: process.env.TWILIO_PHONE_NUMBER || '+1234567890', // Use your Twilio phone number
        to: data.to,
      });

      console.log(`SMS sent successfully to ${data.to}. SID: ${message.sid}`);
      return true;
    } catch (error: any) {
      console.error('Failed to send SMS:', error.message);
      return false;
    }
  }

  static generateAlertSMS(notification: {
    name: string;
    symbol: string;
    currentPrice: number;
    condition: string;
    targetValue: number;
  }): string {
    const symbol = notification.symbol.toUpperCase();
    const conditionText = this.getConditionText(notification.condition, notification.targetValue);
    
    // SMS has 160 character limit, so keep it concise
    return `🚨 ${symbol} Alert: ${notification.name}\n$${notification.currentPrice.toLocaleString()} - ${conditionText}\nTradoxus`;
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

  // Validate phone number format
  static isValidPhoneNumber(phoneNumber: string): boolean {
    // Basic validation - should be in E.164 format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(phoneNumber);
  }

  // Format phone number to E.164 format
  static formatPhoneNumber(phoneNumber: string, countryCode: string = '+1'): string {
    // Remove all non-digit characters
    const digits = phoneNumber.replace(/\D/g, '');
    
    // Add country code if not present
    if (!phoneNumber.startsWith('+')) {
      return `${countryCode}${digits}`;
    }
    
    return phoneNumber;
  }
}
