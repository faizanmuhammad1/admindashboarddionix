import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { User } from "shared";

// Environment variables (you should set these in your environment)
export const JWT_SECRET =
  process.env.JWT_SECRET ||
  "your-super-secret-jwt-key-change-this-in-production";
export const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  "your-super-secret-refresh-key-change-this-in-production";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
export const JWT_REFRESH_EXPIRES_IN =
  process.env.JWT_REFRESH_EXPIRES_IN || "7d";
export const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || "12");

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// JWT token generation
export function generateAccessToken(user: User): string {
  const payload = {
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: "dionixadmin",
    audience: "dionixadmin-users",
  } as jwt.SignOptions);
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign({ userId, type: "refresh" }, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
    issuer: "dionixadmin",
    audience: "dionixadmin-users",
  } as jwt.SignOptions);
}

// JWT token verification
export function verifyAccessToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET, {
      issuer: "dionixadmin",
      audience: "dionixadmin-users",
    });
  } catch (error) {
    throw new Error("Invalid or expired access token");
  }
}

export function verifyRefreshToken(token: string): any {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET, {
      issuer: "dionixadmin",
      audience: "dionixadmin-users",
    });
  } catch (error) {
    throw new Error("Invalid or expired refresh token");
  }
}

// Generate random tokens for password reset, email verification, etc.
export function generateSecureToken(): string {
  return require("crypto").randomBytes(32).toString("hex");
}

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Username validation
export function isValidUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
}

// Rate limiting helper
export function isAccountLocked(user: User): boolean {
  if (!user.lockedUntil) return false;
  return new Date(user.lockedUntil) > new Date();
}

export function shouldLockAccount(loginAttempts: number): boolean {
  return loginAttempts >= 5;
}

export function calculateLockoutTime(): Date {
  // Lock for 30 minutes after 5 failed attempts
  return new Date(Date.now() + 30 * 60 * 1000);
}

// Get JWT expiration time in milliseconds
export function getJWTExpirationTime(): number {
  // Parse JWT_EXPIRES_IN (e.g., "15m" -> 15 * 60 * 1000)
  const match = JWT_EXPIRES_IN.match(/^(\d+)([smhd])$/);
  if (!match || !match[1]) return 15 * 60 * 1000; // Default 15 minutes

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
}
