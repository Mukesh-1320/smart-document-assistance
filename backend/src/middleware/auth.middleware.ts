import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface AuthPayload extends JwtPayload {
  id: string;
}

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // 1. Read JWT from the HttpOnly cookie only
    const token = req.cookies?.smartdocs_token;

    if (!token || typeof token !== "string") {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // 2. Verify JWT secret exists
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("JWT_SECRET is missing");

      res.status(500).json({
        success: false,
        message: "Authentication configuration error",
      });
      return;
    }

    // 3. Verify JWT
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    // 4. Validate JWT payload
    if (typeof decoded === "string" || typeof decoded.id !== "string") {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    // 5. Attach authenticated identity
    (req as Request & { user?: AuthPayload }).user = decoded as AuthPayload;

    // 6. Continue to protected route
    next();
  } catch (error) {
    console.error("Authentication failed:", error);

    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};