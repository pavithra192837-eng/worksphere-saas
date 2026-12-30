
import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  userId: string;
  companyId: string;
  role: "COMPANY_OWNER" | "MANAGER" | "EMPLOYEE";
  mustChangePassword: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. Get token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access token required",
    });
  }

  const token = authHeader.split(" ")[1];
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({
      success: false,
      message: "JWT configuration error",
    });
  }

  // 2. Verify JWT
  let decoded: jwt.JwtPayload;

  try {
    const verified = jwt.verify(token, jwtSecret);

    if (typeof verified === "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    decoded = verified;
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  // 3. Validate token payload
  if (
    typeof decoded.userId !== "string" ||
    typeof decoded.companyId !== "string" ||
    !["COMPANY_OWNER", "MANAGER", "EMPLOYEE"].includes(
      decoded.role as string
    )
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid token payload",
    });
  }

  try {
    // 4. Get the latest user details from database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        companyId: true,
        role: true,
        isActive: true,
        mustChangePassword: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(403).json({
        success: false,
        message: "User account is inactive or unavailable",
      });
    }

    // 5. Verify token information against database
    if (
      user.companyId !== decoded.companyId ||
      user.role !== decoded.role
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication details",
      });
    }

    // 6. Restrict users who must change their temporary password
    const isChangePasswordRoute =
      req.method === "POST" &&
      req.baseUrl === "/api/users" &&
      req.path === "/change-password";

    if (user.mustChangePassword && !isChangePasswordRoute) {
      return res.status(403).json({
        success: false,
        code: "PASSWORD_CHANGE_REQUIRED",
        message: "Please change your temporary password before accessing other features",
      });
    }

    // 7. Attach current user information to request
    req.user = {
      userId: user.id,
      companyId: user.companyId,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication service error",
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
