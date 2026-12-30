import { Request, Response, NextFunction } from "express";

export const requirePasswordChanged = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.mustChangePassword) {
    return res.status(403).json({
      success: false,
      message: "Please change your temporary password before accessing this resource",
      mustChangePassword: true,
    });
  }

  next();
};