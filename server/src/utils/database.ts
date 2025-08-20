import { MongoClient, Db, Collection } from "mongodb";
import type { User } from "shared";

// MongoDB connection string - you should move this to environment variables
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://root:MRJJ@zzy4123@cluster0.un0kmls.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const DATABASE_NAME = process.env.DATABASE_NAME || "dionixadmin";

class DatabaseConnection {
  private static instance: DatabaseConnection;
  private client: MongoClient | null = null;
  private db: Db | null = null;

  private constructor() {}

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public async connect(): Promise<Db> {
    if (this.db) {
      return this.db;
    }

    try {
      this.client = new MongoClient(MONGODB_URI);
      await this.client.connect();
      this.db = this.client.db(DATABASE_NAME);

      console.log("Connected to MongoDB successfully");

      // Create indexes for better performance
      await this.createIndexes();

      return this.db;
    } catch (error) {
      console.error("Failed to connect to MongoDB:", error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      console.log("Disconnected from MongoDB");
    }
  }

  public getDatabase(): Db {
    if (!this.db) {
      throw new Error("Database not connected. Call connect() first.");
    }
    return this.db;
  }

  public getUsersCollection(): Collection<User & { password: string }> {
    return this.getDatabase().collection("users");
  }

  public getRefreshTokensCollection(): Collection<{
    userId: string;
    token: string;
    expiresAt: Date;
    createdAt: Date;
  }> {
    return this.getDatabase().collection("refreshTokens");
  }

  private async createIndexes(): Promise<void> {
    try {
      const usersCollection = this.getUsersCollection();

      // Create unique indexes for email and username
      await usersCollection.createIndex({ email: 1 }, { unique: true });
      await usersCollection.createIndex({ username: 1 }, { unique: true });

      // Create index for password reset tokens
      await usersCollection.createIndex({ passwordResetToken: 1 });
      await usersCollection.createIndex({ emailVerificationToken: 1 });

      // Create TTL index for refresh tokens (auto-delete expired tokens)
      const refreshTokensCollection = this.getRefreshTokensCollection();
      await refreshTokensCollection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0 }
      );

      console.log("Database indexes created successfully");
    } catch (error) {
      console.error("Error creating indexes:", error);
    }
  }

  public async healthCheck(): Promise<boolean> {
    try {
      if (!this.db) {
        return false;
      }

      // Ping the database
      await this.db.admin().ping();
      return true;
    } catch (error) {
      console.error("Database health check failed:", error);
      return false;
    }
  }
}

// Export singleton instance
export const database = DatabaseConnection.getInstance();

// Helper function to ensure connection
export async function ensureDbConnection(): Promise<Db> {
  return await database.connect();
}

// Graceful shutdown helper
export async function closeDbConnection(): Promise<void> {
  await database.disconnect();
}
