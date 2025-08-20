import type { Context, Next } from "hono";
import { verifyAccessToken } from "../utils/auth";
import type { User } from "shared";

// Extend the Context type to include user
declare module "hono" {
  interface Context {
    user?: User;
  }
}

export async function authMiddleware(c: Context, next: Next) {
  try {
    const authHeader = c.req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json(
        {
          message: "Access token is required",
          success: false,
        },
        401
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const decoded = verifyAccessToken(token);

    // In a real application, you would fetch the user from the database here
    // For now, we'll use the decoded token data
    c.user = {
      id: decoded.id,
      email: decoded.email,
      username: decoded.username,
      role: decoded.role,
    } as User;

    await next();
  } catch (error) {
    return c.json(
      {
        message: "Invalid or expired access token",
        success: false,
      },
      401
    );
  }
}

export function requireRole(roles: string[]) {
  return async (c: Context, next: Next) => {
    if (!c.user) {
      return c.json(
        {
          message: "Authentication required",
          success: false,
        },
        401
      );
    }

    if (!roles.includes(c.user.role)) {
      return c.json(
        {
          message: "Insufficient permissions",
          success: false,
        },
        403
      );
    }

    await next();
  };
}

export const requireAdmin = requireRole(["admin"]);
export const requireModerator = requireRole(["admin", "moderator"]);
