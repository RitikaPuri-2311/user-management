import { NextRequest, NextResponse } from "next/server";
import { getAllUsers, createUser } from "../../lib/db";
import type { ApiResponse, User, CreateUserInput } from "../../types/user";

// GET
export async function GET() {
  try {
    const users = await getAllUsers();
    return NextResponse.json({ success: true, data: users });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Failed to load users" },
      { status: 500 }
    );
  }
}

// POST 
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    
    const body: unknown = await request.json();

    if (!isCreateUserInput(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid user data" },
        { status: 400 }
      );
    }

    const user = await createUser(body);
    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create user" },
      { status: 500 }
    );
  }
}

//type guard
function isCreateUserInput(val: unknown): val is CreateUserInput {
  if (typeof val !== "object" || val === null) return false;
  const v = val as Record<string, unknown>;
  return (
    typeof v.name   === "string" &&
    typeof v.email  === "string" &&
    (v.role   === "admin" || v.role   === "editor" || v.role   === "viewer") &&
    (v.status === "active" || v.status === "inactive" || v.status === "pending")
  );
}