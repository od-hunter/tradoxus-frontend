import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface EmailNotificationData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private static isConfigured(): boolean {
    return !!process.env.SENDGRID_API_KEY;
  }

  static async sendEmail(data: EmailNotificationData): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn('SendGrid API key not configured. Email not sent:', data.subject);
      return false;
    }

    try {
      const msg = {
        to: data.to,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@tradoxus.com',
        subject: data.subject,
        text: data.text,
        html: data.html,
      };

      await sgMail.send(msg);
      console.log(`Email sent successfully to ${data.to}: ${data.subject}`);
      return true;
    } catch (error: any) {
      console.error('Failed to send email:', error.message);
      return false;
    }
  }

  static generateAlertEmailHTML(notification: {
    name: string;
    symbol: string;
    currentPrice: number;
    condition: string;
    targetValue: number;
    triggeredAt: Date;
  }): { subject: string; html: string; text: string } {
    const subject = `🚨 Alert Triggered: ${notification.symbol.toUpperCase()} - ${notification.name}`;
    
    const conditionText = this.getConditionText(notification.condition, notification.targetValue);
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${subject}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #1a1a1a; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
            .alert-box { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .price { font-size: 24px; font-weight: bold; color: #e74c3c; }
            .symbol { font-size: 18px; font-weight: bold; color: #2c3e50; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚨 Trading Alert Triggered</h1>
            </div>
            <div class="content">
              <div class="alert-box">
                <h2>${notification.name}</h2>
                <p class="symbol">${notification.symbol.toUpperCase()}</p>
                <p class="price">$${notification.currentPrice.toLocaleString()}</p>
              </div>
              
              <h3>Alert Details:</h3>
              <ul>
                <li><strong>Condition:</strong> ${conditionText}</li>
                <li><strong>Current Price:</strong> $${notification.currentPrice.toLocaleString()}</li>
                <li><strong>Target Value:</strong> $${notification.targetValue.toLocaleString()}</li>
                <li><strong>Triggered At:</strong> ${notification.triggeredAt.toLocaleString()}</li>
              </ul>
              
              <p>This alert was automatically triggered based on your configured conditions. Please review your trading strategy and make informed decisions.</p>
              
              <div class="footer">
                <p>This is an automated message from Tradoxus Alerts System.</p>
                <p>Please do not reply to this email.</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Alert Triggered: ${notification.name}

Symbol: ${notification.symbol.toUpperCase()}
Current Price: $${notification.currentPrice.toLocaleString()}
Condition: ${conditionText}
Target Value: $${notification.targetValue.toLocaleString()}
Triggered At: ${notification.triggeredAt.toLocaleString()}

This alert was automatically triggered based on your configured conditions.

---
This is an automated message from Tradoxus Alerts System.
    `;

    return { subject, html, text };
  }

  private static getConditionText(condition: string, targetValue: number): string {
    switch (condition) {
      case 'PRICE_ABOVE':
        return `Price above $${targetValue.toLocaleString()}`;
      case 'PRICE_BELOW':
        return `Price below $${targetValue.toLocaleString()}`;
      case 'PRICE_CHANGE_PERCENT_UP':
        return `Price increased by ${targetValue}%`;
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return `Price decreased by ${targetValue}%`;
      case 'VOLUME_SPIKE':
        return `Volume spike (${targetValue}x average)`;
      case 'TECHNICAL_LEVEL_BREAK':
        return `Technical level break at $${targetValue.toLocaleString()}`;
      default:
        return condition;
    }
  }
}
