import {
  Request,
  Response,
  NextFunction,
} from "express";

const SAFE_METHODS = [
  "GET",
  "HEAD",
  "OPTIONS",
];

const allowedOrigins = new Set([
  "http://localhost:3000",
]);

export const csrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Allow read-only requests
  if (SAFE_METHODS.includes(req.method)) {
    next();
    return;
  }

  const origin = req.headers.origin;

  // Reject untrusted origins
  if (!origin || !allowedOrigins.has(origin)) {
    res.status(403).json({
      success: false,
      message: "Request origin not allowed",
    });
    return;
  }

  // Verify custom CSRF header
  const csrfHeader = req.get("X-SmartDocs-Request");

  if (csrfHeader !== "XMLHttpRequest") {
    res.status(403).json({
      success: false,
      message: "CSRF validation failed",
    });
    return;
  }

  next();
};