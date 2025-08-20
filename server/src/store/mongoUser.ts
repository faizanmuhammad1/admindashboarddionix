import { ObjectId } from "mongodb";
import type { User, CreateUserRequest } from "shared";
import { hashPassword, generateSecureToken } from "../utils/auth";
import { database } from "../utils/database";

export class MongoUserStore {
  static async createUser(userData: CreateUserRequest): Promise<User> {
    const usersCollection = database.getUsersCollection();
    const hashedPassword = await hashPassword(userData.password);

    const user: User & { password: string } = {
      id: new ObjectId().toString(),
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
      password: hashedPassword,
    };

    const result = await usersCollection.insertOne(user);
    if (!result.acknowledged) {
      throw new Error("Failed to create user");
    }

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    const user = await usersCollection.findOne({ email: email.toLowerCase() });

    if (!user) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      id: user._id?.toString() || user.id,
    } as User;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    const user = await usersCollection.findOne({
      username: username.toLowerCase(),
    });

    if (!user) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      id: user._id?.toString() || user.id,
    } as User;
  }

  static async findByEmailOrUsername(
    emailOrUsername: string
  ): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    const identifier = emailOrUsername.toLowerCase();

    const user = await usersCollection.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      id: user._id?.toString() || user.id,
    } as User;
  }

  static async findById(id: string): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    let user;

    try {
      // Try to find by ObjectId first
      user = await usersCollection.findOne({ _id: new ObjectId(id) });
    } catch {
      // If ObjectId fails, try string id
      user = await usersCollection.findOne({ id: id });
    }

    if (!user) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      id: user._id?.toString() || user.id,
    } as User;
  }

  static async updateUser(
    id: string,
    updates: Partial<User>
  ): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    const updateData = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    let result;
    try {
      // Try to update by ObjectId first
      result = await usersCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: "after" }
      );
    } catch {
      // If ObjectId fails, try string id
      result = await usersCollection.findOneAndUpdate(
        { id: id },
        { $set: updateData },
        { returnDocument: "after" }
      );
    }

    if (!result) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = result;
    return {
      ...userWithoutPassword,
      id: result._id?.toString() || result.id,
    } as User;
  }

  static async deleteUser(id: string): Promise<boolean> {
    const usersCollection = database.getUsersCollection();

    let result;
    try {
      // Try to delete by ObjectId first
      result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
    } catch {
      // If ObjectId fails, try string id
      result = await usersCollection.deleteOne({ id: id });
    }

    return result.deletedCount === 1;
  }

  static async emailExists(email: string): Promise<boolean> {
    const usersCollection = database.getUsersCollection();
    const count = await usersCollection.countDocuments({
      email: email.toLowerCase(),
    });
    return count > 0;
  }

  static async usernameExists(username: string): Promise<boolean> {
    const usersCollection = database.getUsersCollection();
    const count = await usersCollection.countDocuments({
      username: username.toLowerCase(),
    });
    return count > 0;
  }

  static async getPassword(user: User): Promise<string> {
    const usersCollection = database.getUsersCollection();
    let userWithPassword;

    try {
      // Try to find by ObjectId first
      userWithPassword = await usersCollection.findOne({
        _id: new ObjectId(user.id),
      });
    } catch {
      // If ObjectId fails, try string id
      userWithPassword = await usersCollection.findOne({ id: user.id });
    }

    return userWithPassword?.password || "";
  }

  static async getAllUsers(): Promise<User[]> {
    const usersCollection = database.getUsersCollection();
    const users = await usersCollection.find({}).toArray();

    return users.map((user) => {
      const { password, ...userWithoutPassword } = user;
      return {
        ...userWithoutPassword,
        id: user._id?.toString() || user.id,
      } as User;
    });
  }

  static async updateLoginAttempts(
    id: string,
    attempts: number,
    lockedUntil?: Date
  ): Promise<void> {
    const usersCollection = database.getUsersCollection();
    const updateData: any = {
      loginAttempts: attempts,
      updatedAt: new Date().toISOString(),
    };

    if (lockedUntil) {
      updateData.lockedUntil = lockedUntil.toISOString();
    } else {
      updateData.$unset = { lockedUntil: "" };
    }

    try {
      // Try to update by ObjectId first
      await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        lockedUntil
          ? { $set: updateData }
          : { $set: updateData, $unset: { lockedUntil: "" } }
      );
    } catch {
      // If ObjectId fails, try string id
      await usersCollection.updateOne(
        { id: id },
        lockedUntil
          ? { $set: updateData }
          : { $set: updateData, $unset: { lockedUntil: "" } }
      );
    }
  }

  static async updateLastLogin(id: string): Promise<void> {
    const usersCollection = database.getUsersCollection();
    const updateData = {
      lastLogin: new Date().toISOString(),
      loginAttempts: 0,
      updatedAt: new Date().toISOString(),
    };

    try {
      // Try to update by ObjectId first
      await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: updateData,
          $unset: { lockedUntil: "" },
        }
      );
    } catch {
      // If ObjectId fails, try string id
      await usersCollection.updateOne(
        { id: id },
        {
          $set: updateData,
          $unset: { lockedUntil: "" },
        }
      );
    }
  }

  static async setPasswordResetToken(
    id: string,
    token: string,
    expires: Date
  ): Promise<void> {
    const usersCollection = database.getUsersCollection();
    const updateData = {
      passwordResetToken: token,
      passwordResetExpires: expires.toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // Try to update by ObjectId first
      await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
    } catch {
      // If ObjectId fails, try string id
      await usersCollection.updateOne({ id: id }, { $set: updateData });
    }
  }

  static async findByPasswordResetToken(token: string): Promise<User | null> {
    const usersCollection = database.getUsersCollection();
    const user = await usersCollection.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date().toISOString() },
    });

    if (!user) return null;

    // Remove password from returned user object
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      id: user._id?.toString() || user.id,
    } as User;
  }

  static async updatePassword(
    id: string,
    hashedPassword: string
  ): Promise<void> {
    const usersCollection = database.getUsersCollection();
    const updateData = {
      password: hashedPassword,
      lastPasswordChange: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // Try to update by ObjectId first
      await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: updateData,
          $unset: {
            passwordResetToken: "",
            passwordResetExpires: "",
          },
        }
      );
    } catch {
      // If ObjectId fails, try string id
      await usersCollection.updateOne(
        { id: id },
        {
          $set: updateData,
          $unset: {
            passwordResetToken: "",
            passwordResetExpires: "",
          },
        }
      );
    }
  }

  // Refresh token management
  static async saveRefreshToken(
    userId: string,
    token: string,
    expiresAt: Date
  ): Promise<void> {
    const refreshTokensCollection = database.getRefreshTokensCollection();

    await refreshTokensCollection.insertOne({
      userId,
      token,
      expiresAt,
      createdAt: new Date(),
    });
  }

  static async findRefreshToken(
    token: string
  ): Promise<{ userId: string } | null> {
    const refreshTokensCollection = database.getRefreshTokensCollection();

    const tokenDoc = await refreshTokensCollection.findOne({
      token,
      expiresAt: { $gt: new Date() },
    });

    return tokenDoc ? { userId: tokenDoc.userId } : null;
  }

  static async deleteRefreshToken(token: string): Promise<void> {
    const refreshTokensCollection = database.getRefreshTokensCollection();
    await refreshTokensCollection.deleteOne({ token });
  }

  static async deleteAllRefreshTokensForUser(userId: string): Promise<void> {
    const refreshTokensCollection = database.getRefreshTokensCollection();
    await refreshTokensCollection.deleteMany({ userId });
  }
}
