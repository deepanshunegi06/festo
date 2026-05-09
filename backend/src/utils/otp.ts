import crypto from 'crypto';

function generateOTP(length: number = 6): string {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

function getOTPExpiry(minutesFromNow: number): Date {
  const now = new Date();
  return new Date(now.getTime() + minutesFromNow * 60000);
}

function hashOTP(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function verifyOTP(otp: string, hash: string): boolean {
  const computedHash = hashOTP(otp);
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hash));
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function verifyToken(token: string, hash: string): boolean {
  const computedHash = hashToken(token);
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hash));
}

export { generateOTP, getOTPExpiry, hashOTP, verifyOTP, hashToken, verifyToken };
