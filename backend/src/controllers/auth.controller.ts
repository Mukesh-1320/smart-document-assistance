import { Request, Response } from "express";
import User from "../models/User";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client();

const isProduction = process.env.NODE_ENV === "production";

// Cookie options shared by login and logout (they must match exactly)
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
  path: "/",
};


// Register User
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Login User
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    // Find user
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    // Check user exists
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
      return;
    }

    // NEW: Check if user has a password
    if (!user.password) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
      return;
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
      return;
    }

    // Generate JWT
    const token = generateToken(user._id.toString());

    // Store JWT in HttpOnly cookie
    res.cookie("smartdocs_token", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return user information without JWT
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Logout User
export const logout = (req: Request, res: Response): void => {
  res.clearCookie("smartdocs_token", cookieOptions);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// Profile Routes
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as { id: string }).id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    // Include avatar in selected fields
    const user = await User.findById(userId).select(
      "_id name email role avatar"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar ?? "",
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch current user",
    });
  }
};

// ============================================
// Google Login Controller
// ============================================

export const googleLogin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // 1. Receive Google ID token
    const { credential } = req.body ?? {};

    if (typeof credential !== "string" || !credential) {
      res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
      return;
    }

    // 2. Check Google Client ID
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      console.error("GOOGLE_CLIENT_ID is missing");

      res.status(500).json({
        success: false,
        message: "Google authentication is not configured",
      });
      return;
    }

    // 3. Verify Google's ID token
    let payload;

    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });

      payload = ticket.getPayload();
    } catch {
      res.status(401).json({
        success: false,
        message: "Invalid or expired Google credential",
      });
      return;
    }

    // 4. Validate Google account information
    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      res.status(401).json({
        success: false,
        message: "Google account verification failed",
      });
      return;
    }

    const googleId = payload.sub;
    const email = payload.email.trim().toLowerCase();
    const name = payload.name?.trim() || email.split("@")[0];

    const avatar =
      typeof payload.picture === "string" &&
      payload.picture.startsWith("https://")
        ? payload.picture
        : "";

    // 5. Find existing Google user
    let user = await User.findOne({ googleId });

    // Update profile picture for existing Google users
    if (user && avatar && user.avatar !== avatar) {
      user.avatar = avatar;
      await user.save();
    }

    // 6. Create a new user if necessary
    if (!user) {
      // Prevent unsafe automatic linking to existing accounts
      const existingEmailUser = await User.findOne({
        email,
      });

      if (existingEmailUser) {
        res.status(409).json({
          success: false,
          message:
            "An account already exists with this email. Please sign in using your existing method.",
        });
        return;
      }

      // New Google accounts are always normal users
      user = await User.create({
        name,
        email,
        googleId,
        avatar,
        role: "user",
      });
    }

    // 7. Generate existing SmartDocs JWT
    const token = generateToken(user._id.toString());

    // 8. Store JWT in HttpOnly cookie
    res.cookie("smartdocs_token", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 9. Return user information
    // Do not expose JWT in response body
    res.status(200).json({
      success: true,
      message: "Google login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar ?? "",
      },
    });
  } catch (error: unknown) {
    // Handle duplicate email / Google ID during concurrent requests
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this information already exists.",
      });
      return;
    }

    console.error("Google login error:", error);

    res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};
