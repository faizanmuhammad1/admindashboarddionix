import { Hono } from "hono";
import {
  createUserSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  refreshTokenSchema,
} from "shared";
import type {
  ApiResponse,
  ApiErrorResponse,
  LoginResponse,
  User,
} from "shared";
import { UserStore } from "../store/user";
import { MongoUserStore } from "../store/mongoUser";
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateSecureToken,
  isAccountLocked,
  shouldLockAccount,
  calculateLockoutTime,
  getJWTExpirationTime,
} from "../utils/auth";
import { authMiddleware } from "../middleware/auth";

const auth = new Hono();

// Helper function to validate request body
async function validateBody(c: any, schema: any) {
  try {
    const body = await c.req.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      const errors = result.error.errors.map((err: any) => ({
        message: err.message,
        field: err.path.join("."),
      }));
      return { success: false, errors };
    }
    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      errors: [{ message: "Invalid JSON format", field: "body" }],
    };
  }
}

// Register user
auth.post("/register", async (c) => {
  try {
    const validation = await validateBody(c, createUserSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Registration failed",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const data = validation.data;

    // Check if email already exists
    if (await MongoUserStore.emailExists(data.email)) {
      const response: ApiErrorResponse = {
        message: "Registration failed",
        success: false,
        errors: [{ message: "Email already exists", field: "email" }],
      };
      return c.json(response, 400);
    }

    // Check if username already exists
    if (await MongoUserStore.usernameExists(data.username)) {
      const response: ApiErrorResponse = {
        message: "Registration failed",
        success: false,
        errors: [{ message: "Username already exists", field: "username" }],
      };
      return c.json(response, 400);
    }

    // Create user
    const user = await MongoUserStore.createUser(data);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user.id);

    // Remove sensitive data
    const {
      passwordResetToken,
      passwordResetExpires,
      emailVerificationToken,
      emailVerificationExpires,
      ...safeUser
    } = user;

    const response: LoginResponse = {
      user: safeUser,
      token: accessToken,
      refreshToken,
      expiresIn: getJWTExpirationTime(),
    };

    return c.json(response, 201);
  } catch (error) {
    console.error("Registration error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Login user
auth.post("/login", async (c) => {
  try {
    const validation = await validateBody(c, loginSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Login failed",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const { emailOrUsername, password, rememberMe } = validation.data;

    // Find user by email or username
    const user = await MongoUserStore.findByEmailOrUsername(emailOrUsername);
    if (!user) {
      const response: ApiErrorResponse = {
        message: "Invalid credentials",
        success: false,
      };
      return c.json(response, 401);
    }

    // Check if account is locked
    if (isAccountLocked(user)) {
      const response: ApiErrorResponse = {
        message:
          "Account is temporarily locked due to too many failed login attempts",
        success: false,
      };
      return c.json(response, 423);
    }

    // Verify password
    const isValidPassword = await comparePassword(
      password,
      await MongoUserStore.getPassword(user)
    );
    if (!isValidPassword) {
      // Increment login attempts
      const newAttempts = user.loginAttempts + 1;
      const lockoutTime = shouldLockAccount(newAttempts)
        ? calculateLockoutTime()
        : undefined;

      await MongoUserStore.updateLoginAttempts(
        user.id,
        newAttempts,
        lockoutTime
      );

      const response: ApiErrorResponse = {
        message: "Invalid credentials",
        success: false,
      };
      return c.json(response, 401);
    }

    // Check account status
    if (user.status !== "active") {
      const response: ApiErrorResponse = {
        message: "Account is not active",
        success: false,
      };
      return c.json(response, 403);
    }

    // Update last login and reset login attempts
    await MongoUserStore.updateLastLogin(user.id);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user.id);

    // Remove sensitive data
    const {
      passwordResetToken,
      passwordResetExpires,
      emailVerificationToken,
      emailVerificationExpires,
      ...safeUser
    } = user;

    const response: LoginResponse = {
      user: safeUser,
      token: accessToken,
      refreshToken,
      expiresIn: getJWTExpirationTime(),
    };

    return c.json(response, 200);
  } catch (error) {
    console.error("Login error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Refresh token
auth.post("/refresh", async (c) => {
  try {
    const validation = await validateBody(c, refreshTokenSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Invalid request",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const { refreshToken } = validation.data;

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    const user = await MongoUserStore.findById(decoded.userId);

    if (!user || user.status !== "active") {
      const response: ApiErrorResponse = {
        message: "Invalid refresh token",
        success: false,
      };
      return c.json(response, 401);
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user.id);

    const response = {
      token: newAccessToken,
      refreshToken: newRefreshToken,
      expiresIn: getJWTExpirationTime(),
    };

    return c.json(response, 200);
  } catch (error) {
    console.error("Refresh token error:", error);
    const response: ApiErrorResponse = {
      message: "Invalid or expired refresh token",
      success: false,
    };
    return c.json(response, 401);
  }
});

// Get current user profile
auth.get("/profile", authMiddleware, async (c) => {
  try {
    const userId = c.user?.id;
    if (!userId) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    const user = await MongoUserStore.findById(userId);
    if (!user) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    // Remove sensitive data
    const {
      passwordResetToken,
      passwordResetExpires,
      emailVerificationToken,
      emailVerificationExpires,
      ...safeUser
    } = user;

    return c.json(safeUser, 200);
  } catch (error) {
    console.error("Get profile error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Update user profile
auth.put("/profile", authMiddleware, async (c) => {
  try {
    const userId = c.user?.id;
    if (!userId) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    const validation = await validateBody(c, updateProfileSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Invalid request",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const updates = validation.data;
    const updatedUser = await MongoUserStore.updateUser(userId, updates);

    if (!updatedUser) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    // Remove sensitive data
    const {
      passwordResetToken,
      passwordResetExpires,
      emailVerificationToken,
      emailVerificationExpires,
      ...safeUser
    } = updatedUser;

    const response: ApiResponse & { user: typeof safeUser } = {
      message: "Profile updated successfully",
      success: true,
      user: safeUser,
    };

    return c.json(response, 200);
  } catch (error) {
    console.error("Update profile error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Change password
auth.post("/change-password", authMiddleware, async (c) => {
  try {
    const userId = c.user?.id;
    if (!userId) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    const validation = await validateBody(c, changePasswordSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Invalid request",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const { currentPassword, newPassword } = validation.data;
    const user = await MongoUserStore.findById(userId);

    if (!user) {
      const response: ApiErrorResponse = {
        message: "User not found",
        success: false,
      };
      return c.json(response, 404);
    }

    // Verify current password
    const isValidPassword = await comparePassword(
      currentPassword,
      await MongoUserStore.getPassword(user)
    );
    if (!isValidPassword) {
      const response: ApiErrorResponse = {
        message: "Current password is incorrect",
        success: false,
        errors: [
          {
            message: "Current password is incorrect",
            field: "currentPassword",
          },
        ],
      };
      return c.json(response, 400);
    }

    // Hash new password and update
    const hashedPassword = await hashPassword(newPassword);
    await MongoUserStore.updatePassword(userId, hashedPassword);

    const response: ApiResponse = {
      message: "Password changed successfully",
      success: true,
    };

    return c.json(response, 200);
  } catch (error) {
    console.error("Change password error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Forgot password
auth.post("/forgot-password", async (c) => {
  try {
    const validation = await validateBody(c, forgotPasswordSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Invalid request",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const { email } = validation.data;
    const user = await MongoUserStore.findByEmail(email);

    // Always return success to prevent email enumeration
    const response: ApiResponse = {
      message:
        "If an account with that email exists, a password reset link has been sent",
      success: true,
    };

    if (user) {
      // Generate reset token
      const resetToken = generateSecureToken();
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await MongoUserStore.setPasswordResetToken(
        user.id,
        resetToken,
        resetExpires
      );

      // In a real application, you would send an email with the reset link
      console.log(`Password reset token for ${email}: ${resetToken}`);
    }

    return c.json(response, 200);
  } catch (error) {
    console.error("Forgot password error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Reset password
auth.post("/reset-password", async (c) => {
  try {
    const validation = await validateBody(c, resetPasswordSchema);
    if (!validation.success) {
      const response: ApiErrorResponse = {
        message: "Invalid request",
        success: false,
        errors: validation.errors,
      };
      return c.json(response, 400);
    }

    const { token, newPassword } = validation.data;
    const user = await MongoUserStore.findByPasswordResetToken(token);

    if (!user) {
      const response: ApiErrorResponse = {
        message: "Invalid or expired reset token",
        success: false,
      };
      return c.json(response, 400);
    }

    // Hash new password and update
    const hashedPassword = await hashPassword(newPassword);
    await MongoUserStore.updatePassword(user.id, hashedPassword);

    const response: ApiResponse = {
      message: "Password reset successfully",
      success: true,
    };

    return c.json(response, 200);
  } catch (error) {
    console.error("Reset password error:", error);
    const response: ApiErrorResponse = {
      message: "Internal server error",
      success: false,
    };
    return c.json(response, 500);
  }
});

// Logout (just a placeholder since we're using stateless JWT)
auth.post("/logout", authMiddleware, async (c) => {
  // In a real application with refresh token storage, you would invalidate the tokens here
  const response: ApiResponse = {
    message: "Logged out successfully",
    success: true,
  };

  return c.json(response, 200);
});

export default auth;
