import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  userId: string;
  companyId: string;
  role: "COMPANY_OWNER" | "MANAGER" | "EMPLOYEE";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // 1. Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // 3. Verify token
    const decoded = jwt.verify(token, jwtSecret);

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string" ||
      typeof decoded.companyId !== "string" ||
      !["COMPANY_OWNER", "MANAGER", "EMPLOYEE"].includes(
        decoded.role as string
      )
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    // 4. Attach authenticated user information
    req.user = {
      userId: decoded.userId,
      companyId: decoded.companyId,
      role: decoded.role as AuthPayload["role"],
    };

    // 5. Continue to next middleware or route
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

import type { RequestHandler } from "express";

export const authorizeRoles = (
  ...allowedRoles: AuthPayload["role"][]
): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};
