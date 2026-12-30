import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { changePasswordSchema } from "../schemas/auth.schema.js";

const router = Router();

// Change password for authenticated user
router.post(
  "/change-password",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      // 1. Validate request body
      const result = changePasswordSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid password details",
          errors: result.error.flatten(),
        });
      }

      const { currentPassword, newPassword } = result.data;

      // 2. Find authenticated user
      const user = await prisma.user.findUnique({
        where: {
          id: req.user!.userId,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // 3. Verify current password
      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        user.passwordHash
      );

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Current password is incorrect",
        });
      }

      // 4. Hash the new password
      const newPasswordHash = await bcrypt.hash(newPassword, 12);

      // 5. Update password in database
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          passwordHash: newPasswordHash,
          mustChangePassword: false,
        },
      });

      // 6. Return safe response
      return res.status(200).json({
        success: true,
        message: "Password changed successfully",
      });
    } catch (error) {
      console.error("Change password error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to change password",
      });
    }
  }
);

export default router;