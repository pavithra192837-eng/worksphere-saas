
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import departmentRoutes from "./routes/department.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import usersRoutes from "./routes/users.routes.js";
import { requirePasswordChanged } from "./middleware/password.middleware.js";
import reportRoutes from "./routes/report.routes.js";
import sopRoutes from "./routes/sop.routes.js";
import {
  authenticateToken,
  authorizeRoles
} from "./middleware/auth.middleware.js";
import { prisma } from "./config/prisma.js";


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/sops", sopRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkSphere API is running",
  });
});

// Authenticated user details
app.get("/api/auth/me", authenticateToken, requirePasswordChanged, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user!.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        employeeId: true,
        role: true,
        companyId: true,
        company: {
          select: {
            companyName: true,
            companyEmail: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Authenticated user details",
      user,
    });
  } catch (error) {
    console.error("Fetch user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user details",
    });
  }
});

// Owner-only route
app.get(
  "/api/auth/owner-only",
  authenticateToken,
  authorizeRoles("COMPANY_OWNER"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome, Company Owner!",
      role: req.user?.role,
    });
  }
);

// Manager-only test route
app.get(
  "/api/auth/manager-only",
  authenticateToken,
  authorizeRoles("MANAGER"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome, Manager!",
      role: req.user?.role,
    });
  }
);

export default app;
