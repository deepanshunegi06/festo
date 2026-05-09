import { Resend } from 'resend';
import { config } from '@/config';

const resend = new Resend(config.email.resendApiKey);

/**
 * Send OTP verification email
 */
export async function sendOTPEmail(email: string, otp: string, name: string = 'User'): Promise<void> {
  if (!config.email.resendApiKey || config.email.resendApiKey === 'test-key') {
    console.warn('⚠️  Resend API key not configured. Skipping email send.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background-color: #f5f5f5;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 2px 12px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: 600;
            color: #000;
            margin-bottom: 10px;
          }
          h1 {
            font-size: 28px;
            color: #000;
            margin: 20px 0;
            text-align: center;
          }
          .message {
            font-size: 16px;
            color: #666;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 30px;
          }
          .otp-box {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 12px;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
          }
          .otp-label {
            color: rgba(255,255,255,0.9);
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 10px;
          }
          .otp-code {
            color: white;
            font-size: 48px;
            font-weight: 700;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
          }
          .expiry {
            color: #999;
            font-size: 14px;
            margin-top: 20px;
            text-align: center;
          }
          .footer {
            border-top: 1px solid #eee;
            margin-top: 30px;
            padding-top: 20px;
            color: #999;
            font-size: 12px;
            text-align: center;
          }
          .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
            font-size: 14px;
            color: #856404;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">✨ Passport.</div>
            <p style="color: #999; margin: 0;">Premium event ticketing for India</p>
          </div>

          <h1>Verify your email</h1>
          <p class="message">
            Hi ${name},<br><br>
            Use this code to verify your email and access Passport.
          </p>

          <div class="otp-box">
            <div class="otp-label">Your verification code</div>
            <div class="otp-code">${otp}</div>
          </div>

          <div class="warning">
            <strong>Don't share this code</strong> with anyone. We'll never ask for it.
          </div>

          <p style="text-align: center; color: #666; font-size: 14px;">
            This code expires in 10 minutes.
          </p>

          <div class="footer">
            <p>© 2026 Passport. All rights reserved.<br>
            If you didn't request this code, please ignore this email.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const response = await resend.emails.send({
      from: config.email.fromEmail,
      to: email,
      subject: `Your Passport verification code: ${otp}`,
      html: htmlContent,
    });

    if (response.error) {
      throw new Error(`Resend API error: ${response.error.message}`);
    }

    console.log(`✅ Email sent successfully to ${email}. Message ID: ${response.data?.id}`);
  } catch (error) {
    console.error(`❌ Error sending OTP email:`, error instanceof Error ? error.message : error);
    throw error;
  }
}

/**
 * Send welcome email (optional - for future use)
 */
export async function sendWelcomeEmail(email: string, name: string): Promise<void> {
  if (!config.email.resendApiKey) {
    console.warn('⚠️  Resend API key not configured. Skipping email send.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #f5f5f5;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            padding: 40px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Welcome to Passport, ${name}! 🎉</h1>
          <p>Your account is all set. Start discovering India's best events now.</p>
        </div>
      </body>
    </html>
  `;

  try {
    await resend.emails.send({
      from: config.email.fromEmail,
      to: email,
      subject: 'Welcome to Passport',
      html: htmlContent,
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
}
