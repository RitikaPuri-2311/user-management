// src/lib/db.ts
import fs from "fs/promises";
import path from "path";
import type { User, CreateUserInput } from "../types/user";

const DB_PATH = path.join(process.cwd(), "src", "data", "users.json");

async function initDb(): Promise<void> {
  const dir = path.dirname(DB_PATH);

  try {
    await fs.mkdir(dir, { recursive: true });
  } catch {
    // Directory exists
  }

  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify([], null, 2), "utf-8");
  }
}

async function readUsers(): Promise<User[]> {
  try {
    await initDb();
    const data = await fs.readFile(DB_PATH, "utf-8");
    const users = JSON.parse(data) as User[];
    console.log(`📚 Read ${users.length} users from DB`);
    if (users.length > 0) {
      console.log("User IDs:", users.map(u => `${u.id} (${typeof u.id})`));
    }
    return users;
  } catch (error) {
    console.error("Error reading users:", error);
    return [];
  }
}

async function writeUsers(users: User[]): Promise<void> {
  try {
    await initDb();
    await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2), "utf-8");
    console.log(`💾 Wrote ${users.length} users to DB`);
  } catch (error) {
    console.error("Error writing users:", error);
    throw error;
  }
}

export async function getAllUsers(): Promise<User[]> {
  return await readUsers();
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const users = await readUsers();

  // Check duplicate email
  const existing = users.find(
    (u) => u.email.toLowerCase() === input.email.toLowerCase()
  );
  if (existing) {
    throw new Error("DUPLICATE_EMAIL");
  }

  const now = new Date().toISOString();

  const newUser: User = {
    id: Date.now().toString(),
    name: input.name,
    email: input.email,
    role: input.role,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  await writeUsers(users);

  console.log("✅ Created user:", newUser);
  return newUser;
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await readUsers();
  console.log(`🔍 Looking for user with ID: "${id}" (${typeof id})`);
  
  const found = users.find((u) => {
    const match = u.id === id;
    console.log(`  Comparing "${u.id}" (${typeof u.id}) === "${id}" (${typeof id}): ${match}`);
    return match;
  });
  
  console.log(`Result: ${found ? "FOUND" : "NOT FOUND"}`);
  return found || null;
}

export async function updateUser(
  id: string,
  updates: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
): Promise<User | null> {
  const users = await readUsers();
  
  console.log(`\n📝 updateUser called`);
  console.log(`Looking for ID: "${id}" (${typeof id})`);
  console.log(`Updates:`, updates);

  const index = users.findIndex((u) => {
    const match = u.id === id;
    console.log(`  Checking user ${u.id} (${typeof u.id}) === ${id}: ${match}`);
    return match;
  });

  console.log(`Found at index: ${index}`);

  if (index === -1) {
    console.log("❌ User not found in updateUser");
    return null;
  }

  // Check duplicate email (exclude current user)
  if (updates.email) {
    const existing = users.find(
      (u) =>
        u.id !== id && u.email.toLowerCase() === updates.email!.toLowerCase()
    );
    if (existing) {
      throw new Error("DUPLICATE_EMAIL");
    }
  }

  // Apply updates
  const updatedUser: User = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  users[index] = updatedUser;
  await writeUsers(users);

  console.log("✅ User updated successfully:", updatedUser);
  return updatedUser;
}

export async function deleteUser(id: string): Promise<boolean> {
  const users = await readUsers();
  const filtered = users.filter((u) => u.id !== id);

  if (filtered.length === users.length) return false;

  await writeUsers(filtered);
  console.log(`✅ Deleted user with id: ${id}`);
  return true;
}