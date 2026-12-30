import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { registerCompanySchema } from "../schemas/auth.schema.js";
import { loginSchema } from "../schemas/auth.schema.js";
import jwt from "jsonwebtoken";
const router = Router();

router.post("/register-company", async (req, res) => {
  try {
    // 1. Validate the incoming request
    const validation = registerCompanySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    const {
      companyName,
      companyEmail,
      contactNumber,
      website,
      ownerName,
      ownerEmail,
      password,
    } = validation.data;

    // 2. Check whether the company email already exists
    const existingCompany = await prisma.company.findUnique({
      where: { companyEmail },
    });

    if (existingCompany) {
      return res.status(409).json({
        success: false,
        message: "Company email already registered",
      });
    }

    // 3. Check whether the owner email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: ownerEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Owner email already registered",
      });
    }

    // 4. Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // 5. Create company and owner in one transaction
    const result = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          companyName,
          companyEmail,
          contactNumber,
          website: website || null,
        },
      });

      const owner = await tx.user.create({
        data: {
          name: ownerName,
          email: ownerEmail,
          passwordHash,
          role: "COMPANY_OWNER",
          companyId: company.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          companyId: true,
        },
      });

      return { company, owner };
    });

    // 6. Send a safe response
    return res.status(201).json({
      success: true,
      message: "Company registered successfully",
      data: result,
    });
  } catch (error) {
    console.error("Company registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
//login route

router.post("/login", async (req, res) => {
  try {
    // 1. Validate login input
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details",
        errors: validation.error.flatten(),
      });
    }

    const { identifier, password } = validation.data;

    // 2. Find user by email OR employee ID
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { employeeId: identifier },
        ],
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    // Check whether the account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact your company administrator.",
      });
    }

    // 3. Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // 5. Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        companyId: user.companyId,
        role: user.role,
      },
      jwtSecret,
      { expiresIn: "1h" }
    );

    // 6. Return safe user information
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          employeeId: user.employeeId,
          role: user.role,
          companyId: user.companyId,
          mustChangePassword: user.mustChangePassword,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
export default router;