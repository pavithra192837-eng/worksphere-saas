import { Router, Request, Response } from "express";
import {prisma} from "../config/prisma.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";
import {
  createSOPSchema,
  updateSOPSchema,
  updateSOPStatusSchema,
  updateSOPChecklistCompletionSchema,
} from "../schemas/sop.schema.js";

const router = Router();

// All SOP routes require authentication
router.use(authenticateToken);

// --------------------------------------------------
// POST /api/sops
// Create a new SOP
// --------------------------------------------------

router.post(
  "/",
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const validation = createSOPSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid SOP details",
          errors: validation.error.flatten(),
        });
      }

      const {
        title,
        description,
        instructions,
        departmentId,
        checklistItems,
      } = validation.data;

      const { userId, companyId } = req.user!;

      // Verify that the department belongs to this company
      if (departmentId) {
        const department = await prisma.department.findFirst({
          where: {
            id: departmentId,
            companyId,
            isActive: true,
          },
        });

        if (!department) {
          return res.status(404).json({
            message: "Department not found in your company",
          });
        }
      }

      // Create SOP and checklist items together
      const sop = await prisma.sOP.create({
        data: {
          title,
          description,
          instructions,
          departmentId: departmentId ?? null,
          companyId,
          createdBy: userId,

          checklistItems: {
            create: (checklistItems ?? []).map((item, index) => ({
              description: item.description,
              order: index + 1,
            })),
          },
        },
        include: {
          checklistItems: {
            orderBy: {
              order: "asc",
            },
          },
          department: {
            select: {
              name: true,
            },
          },
        },
      });

      return res.status(201).json({
        message: "SOP created successfully",
        sop,
      });
    } catch (error) {
      console.error("Create SOP error:", error);

      return res.status(500).json({
        message: "Failed to create SOP",
      });
    }
  }
);
// PATCH /api/sops/:id
// Update an existing SOP

router.patch(
  "/:id",
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const validation = updateSOPSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid SOP details",
          errors: validation.error.flatten(),
        });
      }

      const sopId = req.params.id;

      if (typeof sopId !== "string") {
        return res.status(400).json({
          message: "Invalid SOP ID",
        });
      }

      const { userId, companyId, role } = req.user!;

      const sop = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "SOP not found",
        });
      }

      // Only draft SOPs can be edited
      if (sop.status !== "DRAFT") {
        return res.status(409).json({
          message: "Only draft SOPs can be updated",
        });
      }

      // Check manager's department permission
      if (role === "MANAGER") {
        const manager = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        if (
          !manager?.departmentId ||
          (sop.departmentId !== null &&
            sop.departmentId !== manager.departmentId)
        ) {
          return res.status(403).json({
            message: "You cannot update this SOP",
          });
        }

        const newDepartmentId = validation.data.departmentId;

        if (
          newDepartmentId !== undefined &&
          newDepartmentId !== null &&
          newDepartmentId !== manager.departmentId
        ) {
          return res.status(403).json({
            message: "You cannot assign this SOP to another department",
          });
        }
      }

      // Validate the new department if supplied
      const newDepartmentId = validation.data.departmentId;

      if (newDepartmentId) {
        const department = await prisma.department.findFirst({
          where: {
            id: newDepartmentId,
            companyId,
            isActive: true,
          },
        });

        if (!department) {
          return res.status(404).json({
            message: "Department not found in your company",
          });
        }
      }

      const updated = await prisma.sOP.updateMany({
        where: {
          id: sopId,
          companyId,
          status: "DRAFT",
        },
        data: validation.data,
      });

      if (updated.count === 0) {
        return res.status(409).json({
          message: "SOP status changed. Please refresh and try again.",
        });
      }

      const updatedSOP = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
        },
        include: {
          checklistItems: {
            orderBy: {
              order: "asc",
            },
          },
          department: {
            select: {
              name: true,
            },
          },
        },
      });

      return res.status(200).json({
        message: "SOP updated successfully",
        sop: updatedSOP,
      });
    } catch (error) {
      console.error("Update SOP error:", error);

      return res.status(500).json({
        message: "Failed to update SOP",
      });
    }
  }
);
// PATCH /api/sops/:id/status
// Publish or deactivate an SOP

router.patch(
  "/:id/status",
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const validation = updateSOPStatusSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid SOP status",
          errors: validation.error.flatten(),
        });
      }

      const sopId = req.params.id;

      if (typeof sopId !== "string") {
        return res.status(400).json({
          message: "Invalid SOP ID",
        });
      }

      const { userId, companyId, role } = req.user!;

      const { status } = validation.data;

      const sop = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "SOP not found",
        });
      }

      // Check manager's department permission
      if (role === "MANAGER") {
        const manager = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        if (
          !manager?.departmentId ||
          (sop.departmentId !== null &&
            sop.departmentId !== manager.departmentId)
        ) {
          return res.status(403).json({
            message: "You cannot change this SOP status",
          });
        }
      }

      // Check valid status transitions
      const validTransition =
        (sop.status === "DRAFT" && status === "PUBLISHED") ||
        (sop.status === "PUBLISHED" && status === "INACTIVE") ||
        (sop.status === "INACTIVE" && status === "PUBLISHED");

      if (!validTransition) {
        return res.status(409).json({
          message: `Cannot change SOP status from ${sop.status} to ${status}`,
        });
      }

      const updated = await prisma.sOP.updateMany({
        where: {
          id: sopId,
          companyId,
          status: sop.status,
        },
        data: {
          status,
        },
      });

      if (updated.count === 0) {
        return res.status(409).json({
          message: "SOP status changed. Please refresh and try again.",
        });
      }

      const updatedSOP = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
        },
      });

      return res.status(200).json({
        message:
          status === "PUBLISHED"
            ? "SOP published successfully"
            : "SOP deactivated successfully",
        sop: updatedSOP,
      });
    } catch (error) {
      console.error("Update SOP status error:", error);

      return res.status(500).json({
        message: "Failed to update SOP status",
      });
    }
  }
);
// --------------------------------------------------
// GET /api/sops
// List SOPs accessible to the logged-in user
// --------------------------------------------------

router.get(
  "/",
  authorizeRoles("COMPANY_OWNER", "MANAGER", "EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const { userId, companyId, role } = req.user!;

      const where: any = {
        companyId,
      };

      // Employees can only see published SOPs
      if (role === "EMPLOYEE") {
        const employee = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        where.status = "PUBLISHED";
        where.OR = [
          { departmentId: null },
          ...(employee?.departmentId
            ? [{ departmentId: employee.departmentId }]
            : []),
        ];
      }

      // Managers can access company-wide and their department's SOPs
      if (role === "MANAGER") {
        const manager = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        if (!manager?.departmentId) {
          return res.status(403).json({
            message: "Manager is not assigned to a department",
          });
        }

        where.OR = [
          { departmentId: null },
          { departmentId: manager.departmentId },
        ];
      }

      const sops = await prisma.sOP.findMany({
        where,
        include: {
          department: {
            select: {
              name: true,
            },
          },
          creator: {
            select: {
              name: true,
            },
          },
          checklistItems: {
            orderBy: {
              order: "asc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        count: sops.length,
        sops,
      });
    } catch (error) {
      console.error("Get SOPs error:", error);

      return res.status(500).json({
        message: "Failed to retrieve SOPs",
      });
    }
  }
);

// --------------------------------------------------
// GET /api/sops/:id
// View a particular SOP
// --------------------------------------------------

router.get(
  "/:id",
  authorizeRoles("COMPANY_OWNER", "MANAGER", "EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const { userId, companyId, role } = req.user!;

      const sopId = req.params.id;

        if (typeof sopId !== "string") {
        return res.status(400).json({
            message: "Invalid SOP ID",
        });
        }

        const sop = await prisma.sOP.findFirst({
        where: {
            id: sopId,
            companyId,
        },
        include: {
          department: {
            select: {
              name: true,
            },
          },
          creator: {
            select: {
              name: true,
            },
          },
          checklistItems: {
            orderBy: {
              order: "asc",
            },
          },
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "SOP not found",
        });
      }

      // Employees can only view published SOPs
      if (role === "EMPLOYEE") {
        const employee = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        const departmentAllowed =
          sop.departmentId === null ||
          sop.departmentId === employee?.departmentId;

        if (sop.status !== "PUBLISHED" || !departmentAllowed) {
          return res.status(403).json({
            message: "You do not have access to this SOP",
          });
        }
      }

      // Managers can only view company-wide or their department's SOPs
      if (role === "MANAGER") {
        const manager = await prisma.user.findFirst({
          where: {
            id: userId,
            companyId,
            isActive: true,
          },
          select: {
            departmentId: true,
          },
        });

        const departmentAllowed =
          sop.departmentId === null ||
          sop.departmentId === manager?.departmentId;

        if (!manager?.departmentId || !departmentAllowed) {
          return res.status(403).json({
            message: "You cannot access this department's SOP",
          });
        }
      }

      return res.status(200).json({
        sop,
      });
    } catch (error) {
      console.error("Get SOP details error:", error);

      return res.status(500).json({
        message: "Failed to retrieve SOP details",
      });
    }
  }
);
// ========================================
// EMPLOYEE SOP ACKNOWLEDGEMENT
// ========================================

router.post(
  "/:id/acknowledge",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const sopId = req.params.id;

      if (typeof sopId !== "string") {
        return res.status(400).json({ message: "Invalid SOP ID" });
      }

      const employeeId = req.user!.userId;
      const companyId = req.user!.companyId;
      const employee = await prisma.user.findUnique({
        where: {
            id: employeeId,
        },
        select: {
            departmentId: true,
        },
        });

        if (!employee) {
        return res.status(404).json({
            message: "Employee not found",
        });
        }

        const departmentId = employee.departmentId;

      // Check whether this SOP is published and accessible.
      const sop = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
          status: "PUBLISHED",
          OR: [
            { departmentId: null },
            { departmentId },
          ],
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "Published SOP not found or access denied",
        });
      }

      // Create acknowledgement only once.
      const acknowledgement = await prisma.sOPAcknowledgement.upsert({
        where: {
          sopId_employeeId: {
            sopId,
            employeeId,
          },
        },
        update: {},
        create: {
          sopId,
          employeeId,
        },
      });

      return res.status(200).json({
        message: "SOP acknowledged successfully",
        acknowledgement,
      });
    } catch (error) {
      console.error("SOP acknowledgement error:", error);

      return res.status(500).json({
        message: "Failed to acknowledge SOP",
      });
    }
  }
);


// ========================================
// EMPLOYEE SOP CHECKLIST COMPLETION
// ========================================

router.patch(
  "/:id/checklist/:itemId",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const sopId = req.params.id;
      const itemId = req.params.itemId;

      if (
        typeof sopId !== "string" ||
        typeof itemId !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid SOP or checklist item ID",
        });
      }

      const validation = updateSOPChecklistCompletionSchema.safeParse(
        req.body
      );

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid checklist data",
          errors: validation.error.issues,
        });
      }

      const employeeId = req.user!.userId;
      const companyId = req.user!.companyId;
      const employee = await prisma.user.findUnique({
        where: {
            id: employeeId,
        },
        select: {
            departmentId: true,
        },
        });

        if (!employee) {
        return res.status(404).json({
            message: "Employee not found",
        });
        }

        const departmentId = employee.departmentId;
      const { completed } = validation.data;

      // Verify SOP access.
      const sop = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
          status: "PUBLISHED",
          OR: [
            { departmentId: null },
            { departmentId },
          ],
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "Published SOP not found or access denied",
        });
      }

      // Employee must acknowledge before completing checklist items.
      const acknowledgement =
        await prisma.sOPAcknowledgement.findUnique({
          where: {
            sopId_employeeId: {
              sopId,
              employeeId,
            },
          },
        });

      if (!acknowledgement) {
        return res.status(403).json({
          message: "Please acknowledge this SOP first",
        });
      }

      // Confirm that the checklist item belongs to this SOP.
      const checklistItem =
        await prisma.sOPChecklistItem.findFirst({
          where: {
            id: itemId,
            sopId,
          },
        });

      if (!checklistItem) {
        return res.status(404).json({
          message: "Checklist item not found",
        });
      }

      if (completed) {
        // Create completion or update its timestamp.
        await prisma.sOPChecklistCompletion.upsert({
          where: {
            checklistItemId_employeeId: {
              checklistItemId: itemId,
              employeeId,
            },
          },
          update: {
            completedAt: new Date(),
          },
          create: {
            checklistItemId: itemId,
            employeeId,
          },
        });
      } else {
        // Delete the completion record to mark it incomplete.
        await prisma.sOPChecklistCompletion.deleteMany({
          where: {
            checklistItemId: itemId,
            employeeId,
          },
        });
      }

      return res.status(200).json({
        message: completed
          ? "Checklist item marked as completed"
          : "Checklist item marked as incomplete",
      });
    } catch (error) {
      console.error("SOP checklist update error:", error);

      return res.status(500).json({
        message: "Failed to update checklist item",
      });
    }
  }
);


// ========================================
// EMPLOYEE SOP PROGRESS
// ========================================

router.get(
  "/:id/progress",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const sopId = req.params.id;

      if (typeof sopId !== "string") {
        return res.status(400).json({ message: "Invalid SOP ID" });
      }

      const employeeId = req.user!.userId;
      const companyId = req.user!.companyId;
      const employee = await prisma.user.findUnique({
        where: {
            id: employeeId,
        },
        select: {
            departmentId: true,
        },
        });

        if (!employee) {
        return res.status(404).json({
            message: "Employee not found",
        });
        }

        const departmentId = employee.departmentId;

      // Fetch SOP, acknowledgement and this employee's completions.
      const sop = await prisma.sOP.findFirst({
        where: {
          id: sopId,
          companyId,
          status: "PUBLISHED",
          OR: [
            { departmentId: null },
            { departmentId },
          ],
        },
        include: {
          checklistItems: {
            orderBy: {
              order: "asc",
            },
            include: {
              completions: {
                where: {
                  employeeId,
                },
              },
            },
          },
          acknowledgements: {
            where: {
              employeeId,
            },
          },
        },
      });

      if (!sop) {
        return res.status(404).json({
          message: "Published SOP not found or access denied",
        });
      }

      const totalItems = sop.checklistItems.length;

      const completedItems = sop.checklistItems.filter(
        (item) => item.completions.length > 0
      ).length;

      const completionPercentage =
        totalItems === 0
            ? 0
            : Math.round((completedItems / totalItems) * 100);

      return res.status(200).json({
        sopId: sop.id,
        title: sop.title,
        acknowledged: sop.acknowledgements.length > 0,
        totalItems,
        completedItems,
        remainingItems: totalItems - completedItems,
        completionPercentage,
        checklist: sop.checklistItems.map((item) => ({
          id: item.id,
          description: item.description,
          order: item.order,
          completed: item.completions.length > 0,
        })),
      });
    } catch (error) {
      console.error("SOP progress error:", error);

      return res.status(500).json({
        message: "Failed to fetch SOP progress",
      });
    }
  }
);
export default router;