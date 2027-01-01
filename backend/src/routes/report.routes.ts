import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma.js";

import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

import {
  createReportSchema,
  updateReportSchema,
  reviewReportSchema,
  reportListQuerySchema,
} from "../schemas/report.schema.js";

const router = Router();

// All report routes require authentication
router.use(authenticateToken);

// ======================================
// 1. CREATE DAILY REPORT
// POST /api/reports
// ======================================

router.post(
  "/",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const validation = createReportSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid report data",
          errors: validation.error.issues,
        });
      }

      const userId = req.user!.userId;
      const companyId = req.user!.companyId;

      const {
        reportDate,
        workSummary,
        tasksCompleted,
        workInProgress,
        pendingTasks,
        challenges,
        additionalComments,
      } = validation.data;

      const report = await prisma.dailyReport.create({
        data: {
          employeeId: userId,
          companyId,

          reportDate: new Date(`${reportDate}T00:00:00.000Z`),

          workSummary: workSummary ?? "",
          tasksCompleted: tasksCompleted ?? "",

          workInProgress,
          pendingTasks,
          challenges,
          additionalComments,

          status: "DRAFT",
        },
      });

      return res.status(201).json({
        success: true,
        message: "Daily report saved as draft",
        report,
      });
    } catch (error) {
      console.error("Create report error:", error);

      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        return res.status(409).json({
          success: false,
          message: "A report already exists for this date",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to create daily report",
      });
    }
  }
);

// ======================================
// 2. GET ALL REPORTS
// GET /api/reports
// ======================================

router.get(
  "/",
  authorizeRoles("MANAGER", "COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const validation = reportListQuerySchema.safeParse(req.query);

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid report filters",
          errors: validation.error.flatten(),
        });
      }

      const { status, reportDate } = validation.data;

      const { userId, companyId, role } = req.user!;

      const where: any = {
        companyId,
      };

      if (status) {
        where.status = status;
      }

      if (reportDate) {
        where.reportDate = new Date(
          `${reportDate}T00:00:00.000Z`
        );
      }

      // Managers can view only their department reports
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

        where.employee = {
          is: {
            departmentId: manager.departmentId,
          },
        };
      }

      const reports = await prisma.dailyReport.findMany({
        where,
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              employeeId: true,
              designation: true,
              department: {
                select: {
                  name: true,
                },
              },
            },
          },

          reviewer: {
            select: {
              name: true,
            },
          },
        },

        orderBy: {
          reportDate: "desc",
        },
      });

      return res.status(200).json({
        count: reports.length,
        reports,
      });
    } catch (error) {
      console.error("Get reports error:", error);

      return res.status(500).json({
        message: "Failed to retrieve reports",
      });
    }
  }
);

// ======================================
// 3. GET EMPLOYEE'S OWN REPORTS
// GET /api/reports/my
// ======================================

router.get(
  "/my",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.userId;
      const companyId = req.user!.companyId;

      const reports = await prisma.dailyReport.findMany({
        where: {
          employeeId: userId,
          companyId,
        },

        orderBy: {
          reportDate: "desc",
        },
      });

      return res.status(200).json({
        success: true,
        count: reports.length,
        reports,
      });
    } catch (error) {
      console.error("Fetch my reports error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch daily reports",
      });
    }
  }
);

// ======================================
// GET EMPLOYEES WHO HAVE NOT SUBMITTED REPORTS
// GET /api/reports/missing-submissions?reportDate=YYYY-MM-DD
// ======================================

router.get(
  "/missing-submissions",
  authorizeRoles("MANAGER", "COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      // 1. Validate the requested date
      const validation = reportListQuerySchema.safeParse(req.query);

      if (!validation.success || !validation.data.reportDate) {
        return res.status(400).json({
          success: false,
          message: "A valid reportDate is required (YYYY-MM-DD)",
        });
      }

      const reportDate = new Date(
        `${validation.data.reportDate}T00:00:00.000Z`
      );

      const { userId, companyId, role } = req.user!;

      // 2. Build employee filters
      const employeeWhere: any = {
        companyId,
        role: "EMPLOYEE",
        isActive: true,
      };

      // 3. Restrict managers to their own department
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
            success: false,
            message: "Manager is not assigned to a department",
          });
        }

        employeeWhere.departmentId = manager.departmentId;
      }

      // 4. Get active employees in the permitted scope
      const employees = await prisma.user.findMany({
        where: employeeWhere,
        select: {
          id: true,
          employeeId: true,
          name: true,
          designation: true,
          department: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      // 5. Find employees who submitted a report on this date
      // DRAFT reports are not considered submitted
      const submittedReports = await prisma.dailyReport.findMany({
        where: {
          companyId,
          reportDate,
          status: {
            not: "DRAFT",
          },
          employeeId: {
            in: employees.map((employee) => employee.id),
          },
        },
        select: {
          employeeId: true,
        },
      });

      // 6. Store submitted employee IDs for quick lookup
      const submittedEmployeeIds = new Set(
        submittedReports.map((report) => report.employeeId)
      );

      // 7. Employees without a submitted report are considered missing
      const missingEmployees = employees.filter(
        (employee) => !submittedEmployeeIds.has(employee.id)
      );

      return res.status(200).json({
        success: true,
        reportDate: validation.data.reportDate,
        count: missingEmployees.length,
        employees: missingEmployees,
      });
    } catch (error) {
      console.error("Missing submissions error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch employees with missing submissions",
      });
    }
  }
);

// ======================================
// 4. GET INDIVIDUAL REPORT
// GET /api/reports/:id
// ======================================

router.get(
  "/:id",
  authorizeRoles("EMPLOYEE", "MANAGER", "COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      const reportId = req.params.id as string;

      const { userId, companyId, role } = req.user!;

      const report = await prisma.dailyReport.findFirst({
        where: {
          id: reportId,
          companyId,
        },

        include: {
          employee: {
            select: {
              id: true,
              name: true,
              employeeId: true,
              departmentId: true,

              department: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },

          reviewer: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!report) {
        return res.status(404).json({
          success: false,
          message: "Report not found",
        });
      }

      // Employees can access only their reports
      if (
        role === "EMPLOYEE" &&
        report.employeeId !== userId
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot access another employee's report",
        });
      }

      // Managers can access only their department reports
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
          manager.departmentId !== report.employee.departmentId
        ) {
          return res.status(403).json({
            success: false,
            message: "You cannot access reports outside your department",
          });
        }
      }

      return res.status(200).json({
        success: true,
        report,
      });
    } catch (error) {
      console.error("Fetch individual report error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch report",
      });
    }
  }
);

// ======================================
// 5. UPDATE DAILY REPORT
// PUT /api/reports/:id
// ======================================

router.put(
  "/:id",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const reportId = req.params.id as string;

      const userId = req.user!.userId;
      const companyId = req.user!.companyId;

      // Validate incoming data
      const validation = updateReportSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid report data",
          errors: validation.error.issues,
        });
      }

      // Find employee's report
      const existingReport = await prisma.dailyReport.findFirst({
        where: {
          id: reportId,
          employeeId: userId,
          companyId,
        },
      });

      if (!existingReport) {
        return res.status(404).json({
          success: false,
          message: "Report not found",
        });
      }

      // Only drafts and revision-requested reports can be edited
      if (
        existingReport.status !== "DRAFT" &&
        existingReport.status !== "REVISION_REQUESTED"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Only draft or revision-requested reports can be edited",
        });
      }

      const updatedReport = await prisma.dailyReport.update({
        where: {
          id: reportId,
        },

        data: validation.data,
      });

      return res.status(200).json({
        success: true,
        message: "Daily report updated successfully",
        report: updatedReport,
      });
    } catch (error) {
      console.error("Update report error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update daily report",
      });
    }
  }
);

// ======================================
// 6. SUBMIT DAILY REPORT
// PATCH /api/reports/:id/submit
// ======================================

router.patch(
  "/:id/submit",
  authorizeRoles("EMPLOYEE"),
  async (req: Request, res: Response) => {
    try {
      const reportId = req.params.id as string;

      const userId = req.user!.userId;
      const companyId = req.user!.companyId;

      // Find employee's report
      const existingReport = await prisma.dailyReport.findFirst({
        where: {
          id: reportId,
          employeeId: userId,
          companyId,
        },
      });

      if (!existingReport) {
        return res.status(404).json({
          success: false,
          message: "Report not found",
        });
      }

      // Check report status
      if (
        existingReport.status !== "DRAFT" &&
        existingReport.status !== "REVISION_REQUESTED"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This report cannot be submitted in its current status",
        });
      }

      // Validate required fields
      if (
        !existingReport.workSummary.trim() ||
        !existingReport.tasksCompleted.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Work summary and tasks completed are required before submission",
        });
      }

      // Update report status
      const result = await prisma.dailyReport.updateMany({
        where: {
          id: reportId,
          employeeId: userId,
          companyId,

          status: {
            in: ["DRAFT", "REVISION_REQUESTED"],
          },
        },

        data: {
          status: "SUBMITTED",

          managerFeedback: null,
          reviewedBy: null,
          reviewedAt: null,
        },
      });

      // Prevent simultaneous submissions
      if (result.count === 0) {
        return res.status(409).json({
          success: false,
          message:
            "Report status has changed. Please refresh and try again.",
        });
      }

      const submittedReport = await prisma.dailyReport.findUnique({
        where: {
          id: reportId,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Daily report submitted successfully",
        report: submittedReport,
      });
    } catch (error) {
      console.error("Submit report error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to submit daily report",
      });
    }
  }
);

// ======================================
// 7. REVIEW DAILY REPORT
// PATCH /api/reports/:id/review
// ======================================

router.patch(
  "/:id/review",
  authorizeRoles("MANAGER", "COMPANY_OWNER"),
  async (req: Request, res: Response) => {
    try {
      // Validate review details
      const validation = reviewReportSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid review details",
          errors: validation.error.flatten(),
        });
      }

      const { status, managerFeedback } = validation.data;

      const { userId, companyId, role } = req.user!;

      // FIX 1: Ensure reportId is a string
      const reportId = req.params.id as string;

      // FIX 2: Include employee relation
      const report = await prisma.dailyReport.findFirst({
        where: {
          id: reportId,
          companyId,
        },

        include: {
          employee: {
            select: {
              departmentId: true,
            },
          },
        },
      });

      if (!report) {
        return res.status(404).json({
          message: "Report not found",
        });
      }

      // Check manager's department access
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
          manager.departmentId !== report.employee.departmentId
        ) {
          return res.status(403).json({
            message:
              "You cannot review reports outside your department",
          });
        }
      }

      // Check report status
      if (
        report.status !== "SUBMITTED" &&
        report.status !== "UNDER_REVIEW"
      ) {
        return res.status(409).json({
          message: "This report is not available for review",
        });
      }

      // Update review status
      const updated = await prisma.dailyReport.updateMany({
        where: {
          id: report.id,
          companyId,

          status: {
            in: ["SUBMITTED", "UNDER_REVIEW"],
          },
        },

        data: {
          status,
          managerFeedback: managerFeedback?.trim() || null,
          reviewedBy: userId,
          reviewedAt: new Date(),
        },
      });

      if (updated.count === 0) {
        return res.status(409).json({
          message: "Report status has already changed",
        });
      }

      const updatedReport = await prisma.dailyReport.findUnique({
        where: {
          id: report.id,
        },

        include: {
          employee: {
            select: {
              name: true,
              employeeId: true,
            },
          },

          reviewer: {
            select: {
              name: true,
            },
          },
        },
      });

      return res.status(200).json({
        message:
          status === "APPROVED"
            ? "Report approved successfully"
            : "Revision requested successfully",

        report: updatedReport,
      });
    } catch (error) {
      console.error("Review report error:", error);

      return res.status(500).json({
        message: "Failed to review report",
      });
    }
  }
);


export default router;