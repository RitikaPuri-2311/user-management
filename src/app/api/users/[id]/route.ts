// src/app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getUserById, updateUser, deleteUser, getAllUsers } from "../../..//lib/db";
import type { ApiResponse, User, UserRole, UserStatus } from "../../../types/user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET single user
export async function GET(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    const { id } = await context.params;
    console.log("\n📖 GET /api/users/[id]");
    console.log("ID:", id);
    
    const user = await getUserById(id);

    if (!user) {
      console.log("❌ User not found");
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    console.log("✅ User found:", user);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("❌ GET /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// PUT update user
export async function PUT(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    const { id } = await context.params;
    const body = await request.json();

    console.log("\n🔍 PUT /api/users/[id]");
    console.log("URL ID:", id);
    console.log("URL ID type:", typeof id);
    console.log("Request body:", JSON.stringify(body, null, 2));

    // Get all users to debug
    const allUsers = await getAllUsers();
    console.log("All users in DB:", allUsers.length);
    console.log("All user IDs:", allUsers.map(u => ({ id: u.id, type: typeof u.id })));

    // Check if user exists first
    const existingUser = await getUserById(id);
    console.log("User exists?", existingUser ? "YES" : "NO");
    
    if (existingUser) {
      console.log("Existing user details:", {
        id: existingUser.id,
        idType: typeof existingUser.id,
        name: existingUser.name,
        email: existingUser.email
      });
    }

    // Validate fields
    const validRoles: UserRole[] = ["admin", "editor", "viewer"];
    const validStatuses: UserStatus[] = ["active", "inactive", "pending"];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const updates: Partial<Omit<User, "id" | "createdAt" | "updatedAt">> = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: "Invalid name" },
          { status: 400 }
        );
      }
      updates.name = body.name.trim();
    }

    if (body.email !== undefined) {
      if (typeof body.email !== "string" || !emailRegex.test(body.email)) {
        return NextResponse.json(
          { success: false, error: "Invalid email format" },
          { status: 400 }
        );
      }
      updates.email = body.email.trim().toLowerCase();
    }

    if (body.role !== undefined) {
      if (!validRoles.includes(body.role)) {
        return NextResponse.json(
          { success: false, error: "Invalid role" },
          { status: 400 }
        );
      }
      updates.role = body.role;
    }

    if (body.status !== undefined) {
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: "Invalid status" },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    console.log("Updates to apply:", updates);

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const user = await updateUser(id, updates);

    if (!user) {
      console.log("❌ updateUser returned null - user not found");
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    console.log("✅ User updated successfully:", user);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("❌ PUT /api/users/[id] error:", error);

    if (error instanceof Error) {
      console.error("Error message:", error.message);
      
      if (error.message === "DUPLICATE_EMAIL") {
        return NextResponse.json(
          { success: false, error: "A user with this email already exists" },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { success: false, error: "Failed to update user" },
      { status: 500 }
    );
  }
}

// DELETE user
export async function DELETE(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse<ApiResponse<null>>> {
  try {
    const { id } = await context.params;
    console.log("\n🗑️ DELETE /api/users/[id]");
    console.log("ID:", id);
    
    const success = await deleteUser(id);

    if (!success) {
      console.log("❌ User not found");
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    console.log("✅ User deleted successfully");
    return NextResponse.json({ success: true, data: null });
  } catch (error) {
    console.error("❌ DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete user" },
      { status: 500 }
    );
  }
}