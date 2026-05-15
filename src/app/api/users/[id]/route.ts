import { NextRequest, NextResponse } from "next/server";
import { getUserById, updateUser, deleteUser } from "../../../lib/db";
import type { ApiResponse, User } from "../../../types/user";


interface Context { params: Promise<{ id: string }> }

// GET user through id
export async function GET(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  const user = await getUserById(id);
  if (!user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "User not found" },
      { status: 404 }
    );
  }
  return NextResponse.json<ApiResponse<User>>({ success: true, data: user });
}

// PUT user
export async function PUT(req: NextRequest, { params }: Context) {
  const { id } = await params;
  const body = await req.json();
  const updated = await updateUser({ ...body, id });
  if (!updated) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "User not found" },
      { status: 404 }
        );
  }
  return NextResponse.json<ApiResponse<User>>({ success: true, data: updated });
}

// Delete user
export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  const deleted = await deleteUser(id);
  if (!deleted) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "User not found" },
      { status: 404 }
    );
  }
  return new NextResponse(null, { status: 204 });
}