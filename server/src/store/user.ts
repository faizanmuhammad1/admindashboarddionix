import type { User, CreateUserRequest } from "shared";
import { hashPassword, generateSecureToken } from "../utils/auth";

// In-memory user storage (replace with actual database in production)
const users: Map<string, User> = new Map();

// Helper to generate unique ID
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export class UserStore {
  static async createUser(userData: CreateUserRequest): Promise<User> {
    const id = generateId();
    const hashedPassword = await hashPassword(userData.password);

    const user: User = {
      id,
      email: userData.email.toLowerCase(),
      username: userData.username.toLowerCase(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      fullName: `${userData.firstName} ${userData.lastName}`,
      phone: userData.phone,
      dateOfBirth: userData.dateOfBirth,
      gender: userData.gender,
      role: "user",
      status: "active",
      emailVerified: false,
      phoneVerified: false,
      twoFactorEnabled: false,
      loginAttempts: 0,
      emailVerificationToken: generateSecureToken(),
      emailVerificationExpires: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ).toISOString(), // 24 hours
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      preferences: {
        theme: "system",
        language: "en",
        timezone: "UTC",
        notifications: {
          email: true,
          push: true,
          sms: false,
        },
      },
    };

    (user as any).password = hashedPassword;
    users.set(id, user);

    return user;
  }

  static async findByEmail(email: string): Promise<User | null> {
    for (const user of users.values()) {
      if (user.email === email.toLowerCase()) {
        return user;
      }
    }
    return null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    for (const user of users.values()) {
      if (user.username === username.toLowerCase()) {
        return user;
      }
    }
    return null;
  }

  static async findByEmailOrUsername(
    emailOrUsername: string
  ): Promise<User | null> {
    const identifier = emailOrUsername.toLowerCase();
    for (const user of users.values()) {
      if (user.email === identifier || user.username === identifier) {
        return user;
      }
    }
    return null;
  }

  static async findById(id: string): Promise<User | null> {
    return users.get(id) || null;
  }

  static async updateUser(
    id: string,
    updates: Partial<User>
  ): Promise<User | null> {
    const user = users.get(id);
    if (!user) return null;

    const updatedUser = {
      ...user,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    users.set(id, updatedUser);
    return updatedUser;
  }

  static async deleteUser(id: string): Promise<boolean> {
    return users.delete(id);
  }

  static async emailExists(email: string): Promise<boolean> {
    return (await this.findByEmail(email)) !== null;
  }

  static async usernameExists(username: string): Promise<boolean> {
    return (await this.findByUsername(username)) !== null;
  }

  static getPassword(user: User): string {
    return (user as any).password || "";
  }

  static async getAllUsers(): Promise<User[]> {
    return Array.from(users.values());
  }

  static async updateLoginAttempts(
    id: string,
    attempts: number,
    lockedUntil?: Date
  ): Promise<void> {
    const user = users.get(id);
    if (user) {
      user.loginAttempts = attempts;
      user.lockedUntil = lockedUntil?.toISOString();
      user.updatedAt = new Date().toISOString();
      users.set(id, user);
    }
  }

  static async updateLastLogin(id: string): Promise<void> {
    const user = users.get(id);
    if (user) {
      user.lastLogin = new Date().toISOString();
      user.loginAttempts = 0; // Reset login attempts on successful login
      user.lockedUntil = undefined;
      user.updatedAt = new Date().toISOString();
      users.set(id, user);
    }
  }

  static async setPasswordResetToken(
    id: string,
    token: string,
    expires: Date
  ): Promise<void> {
    const user = users.get(id);
    if (user) {
      user.passwordResetToken = token;
      user.passwordResetExpires = expires.toISOString();
      user.updatedAt = new Date().toISOString();
      users.set(id, user);
    }
  }

  static async findByPasswordResetToken(token: string): Promise<User | null> {
    for (const user of users.values()) {
      if (
        user.passwordResetToken === token &&
        user.passwordResetExpires &&
        new Date(user.passwordResetExpires) > new Date()
      ) {
        return user;
      }
    }
    return null;
  }

  static async updatePassword(
    id: string,
    hashedPassword: string
  ): Promise<void> {
    const user = users.get(id);
    if (user) {
      (user as any).password = hashedPassword;
      user.lastPasswordChange = new Date().toISOString();
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.updatedAt = new Date().toISOString();
      users.set(id, user);
    }
  }
}
