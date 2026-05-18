// src/app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAllUsers, createUser } from "../../lib/db";
import type { ApiResponse, User, UserRole, UserStatus } from "../../types/user";

// GET all users
export async function GET(): Promise<NextResponse<ApiResponse<User[]>>> {
  try {
    console.log("\n📖 GET /api/users");
    const users = await getAllUsers();
    console.log(`✅ Returning ${users.length} users`);
    return NextResponse.json({ success: true, data: users });
  } catch (err) {
    console.error("❌ GET /api/users error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load users" },
      { status: 500 }
    );
  }
}

// POST create user
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    const body = await request.json();

    console.log("\n➕ POST /api/users");
    console.log("Request body:", JSON.stringify(body, null, 2));

    const validRoles: UserRole[] = ["admin", "editor", "viewer"];
    const validStatuses: UserStatus[] = ["active", "inactive", "pending"];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validate all required fields
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      console.log("❌ Validation failed: Invalid name");
      return NextResponse.json(
        { success: false, error: "Name is required" },
        { status: 400 }
      );
    }

    if (!body.email || typeof body.email !== "string" || !emailRegex.test(body.email)) {
      console.log("❌ Validation failed: Invalid email");
      return NextResponse.json(
        { success: false, error: "Valid email is required" },
        { status: 400 }
      );
    }

    if (!body.role || !validRoles.includes(body.role)) {
      console.log("❌ Validation failed: Invalid role");
      return NextResponse.json(
        { success: false, error: "Valid role is required" },
        { status: 400 }
      );
    }

    if (!body.status || !validStatuses.includes(body.status)) {
      console.log("❌ Validation failed: Invalid status");
      return NextResponse.json(
        { success: false, error: "Valid status is required" },
        { status: 400 }
      );
    }

    const userInput = {
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      role: body.role as UserRole,
      status: body.status as UserStatus,
    };

    console.log("✅ Validation passed");
    console.log("Creating user with data:", userInput);

    const user = await createUser(userInput);
    
    console.log("✅ User created successfully:", user);
    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (err) {
    console.error("❌ POST /api/users error:", err);
    
    if (err instanceof Error) {
      console.error("Error message:", err.message);
      console.error("Error stack:", err.stack);
      
      if (err.message === "DUPLICATE_EMAIL") {
        return NextResponse.json(
          { success: false, error: "A user with this email already exists" },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to create user" 
      },
      { status: 500 }
    );
  }
}