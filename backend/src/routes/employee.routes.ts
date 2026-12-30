
import { Router, Request, Response } from "express";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { createEmployeeSchema } from "../schemas/employee.schema.js";
import { updateEmployeeSchema } from "../schemas/employee.schema.js";
import { updateEmployeeStatusSchema } from "../schemas/employee.schema.js";
import { requirePasswordChanged } from "../middleware/password.middleware.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// Generate a unique employee ID
const generateEmployeeId = async () => {
  let employeeId = "";

  do {
    employeeId = `EMP-${randomBytes(4).toString("hex").toUpperCase()}`;
  } while (
    await prisma.user.findUnique({
      where: { employeeId },
    })
  );

  return employeeId;
};

// Create a new employee
router.post(
  "/",
  authenticateToken,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = createEmployeeSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee details",
          errors: result.error.flatten(),
        });
      }

      const {
        name,
        email,
        contactNumber,
        departmentId,
        designation,
        role,
      } = result.data;

      // Check whether the email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered",
        });
      }

      // Verify that the department belongs to this company and is active
      const department = await prisma.department.findFirst({
        where: {
          id: departmentId,
          companyId: req.user!.companyId,
          isActive: true,
        },
      });

      if (!department) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive department",
        });
      }

      // Generate employee ID and temporary password
      const employeeId = await generateEmployeeId();
      const temporaryPassword = randomBytes(12).toString("base64url");

      // Hash the temporary password before storing it
      const passwordHash = await bcrypt.hash(temporaryPassword, 12);

      const employee = await prisma.user.create({
        data: {
          employeeId,
          name,
          email,
          contactNumber,
          passwordHash,
          departmentId,
          designation,
          role,
          companyId: req.user!.companyId,
          isActive: true,
          mustChangePassword: true,
        },
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          contactNumber: true,
          departmentId: true,
          designation: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true,
        },
      });

      return res.status(201).json({
        success: true,
        message: "Employee created successfully",
        data: {
          employee,
          temporaryPassword,
        },
      });
    } catch (error) {
      console.error("Create employee error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to create employee",
      });
    }
  }
);

// Get all employees belonging to the logged-in company
router.get(
  "/",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const employees = await prisma.user.findMany({
        where: {
          companyId: req.user!.companyId,
          role: {
            in: ["MANAGER", "EMPLOYEE"],
          },
        },
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          contactNumber: true,
          designation: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true,
          department: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        success: true,
        data: employees,
      });
    } catch (error) {
      console.error("Get employees error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch employees",
      });
    }
  }
);

// Get one employee by ID
router.get(
  "/:id",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER", "MANAGER"),
  async (req: Request, res: Response) => {
    try {
      const employee = await prisma.user.findFirst({
        where: {
          id: req.params.id as string,
          companyId: req.user!.companyId,
          role: {
            in: ["MANAGER", "EMPLOYEE"],
          },
        },
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          contactNumber: true,
          designation: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true,
          department: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: "Employee not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: employee,
      });
    } catch (error) {
      console.error("Get employee error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch employee",
      });
    }
  }
);
// Update employee details
router.put(
  "/:id",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = updateEmployeeSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee details",
          errors: result.error.flatten(),
        });
      }

      const existingEmployee = await prisma.user.findFirst({
        where: {
          id: req.params.id as string,
          companyId: req.user!.companyId,
          role: {
            in: ["MANAGER", "EMPLOYEE"],
          },
        },
      });

      if (!existingEmployee) {
        return res.status(404).json({
          success: false,
          message: "Employee not found",
        });
      }

      if (result.data.departmentId) {
        const department = await prisma.department.findFirst({
          where: {
            id: result.data.departmentId,
            companyId: req.user!.companyId,
            isActive: true,
          },
        });

        if (!department) {
          return res.status(400).json({
            success: false,
            message: "Invalid or inactive department",
          });
        }
      }

      const employee = await prisma.user.update({
        where: {
          id: existingEmployee.id,
        },
        data: result.data,
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          contactNumber: true,
          designation: true,
          role: true,
          isActive: true,
          department: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Employee updated successfully",
        data: employee,
      });
    } catch (error) {
      console.error("Update employee error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update employee",
      });
    }
  }
);
// Activate or deactivate an employee
router.patch(
  "/:id/status",
  authenticateToken,
  requirePasswordChanged,
  authorizeRoles("COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const result = updateEmployeeStatusSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee status",
          errors: result.error.flatten(),
        });
      }

      const existingEmployee = await prisma.user.findFirst({
        where: {
          id: req.params.id as string,
          companyId: req.user!.companyId,
          role: {
            in: ["MANAGER", "EMPLOYEE"],
          },
        },
      });

      if (!existingEmployee) {
        return res.status(404).json({
          success: false,
          message: "Employee not found",
        });
      }

      const employee = await prisma.user.update({
        where: {
          id: existingEmployee.id,
        },
        data: {
          isActive: result.data.isActive,
        },
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Employee status updated successfully",
        data: employee,
      });
    } catch (error) {
      console.error("Update employee status error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update employee status",
      });
    }
  }
);
export default router;
