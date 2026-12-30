
import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { requirePasswordChanged } from "../middleware/password.middleware.js";
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  updateDepartmentStatusSchema,
} from "../schemas/department.schema.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// Create a new department
router.post(
  "/",
  authenticateToken,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = createDepartmentSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid department details",
          errors: result.error.flatten(),
        });
      }

      const department = await prisma.department.create({
        data: {
          name: result.data.name,
          description: result.data.description || null,
          companyId: req.user!.companyId,
        },
      });

      return res.status(201).json({
        success: true,
        message: "Department created successfully",
        data: department,
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "Department already exists in your company",
        });
      }

      console.error("Create department error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to create department",
      });
    }
  }
);

// Get all departments belonging to the logged-in company
router.get(
  "/",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const departments = await prisma.department.findMany({
        where: {
          companyId: req.user!.companyId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        success: true,
        data: departments,
      });
    } catch (error) {
      console.error("Get departments error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch departments",
      });
    }
  }
);

// Update department details
router.put(
  "/:id",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = updateDepartmentSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid department details",
          errors: result.error.flatten(),
        });
      }

      const existingDepartment = await prisma.department.findFirst({
        where: {
          id: req.params.id as string,
          companyId: req.user!.companyId,
        },
      });

      if (!existingDepartment) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      const department = await prisma.department.update({
        where: {
          id: existingDepartment.id,
        },
        data: {
          name: result.data.name,
          description: result.data.description || null,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Department updated successfully",
        data: department,
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "Department name already exists in your company",
        });
      }

      console.error("Update department error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update department",
      });
    }
  }
);

// Activate or deactivate a department
router.patch(
  "/:id/status",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = updateDepartmentStatusSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
          errors: result.error.flatten(),
        });
      }

      const existingDepartment = await prisma.department.findFirst({
        where: {
          id: req.params.id as string,
          companyId: req.user!.companyId,
        },
      });

      if (!existingDepartment) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      const department = await prisma.department.update({
        where: {
          id: existingDepartment.id,
        },
        data: {
          isActive: result.data.isActive,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Department status updated successfully",
        data: department,
      });
    } catch (error) {
      console.error("Update department status error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update department status",
      });
    }
  }
);

export default router;
