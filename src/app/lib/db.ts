
import fs from 'fs/promises';
import path from 'path';
import type { User, CreateUserInput } from '../types/user';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'users.json');

async function initDb(): Promise<void> {
  const dir = path.dirname(DB_PATH);
  
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch (err) {
    // Directory might already exist
  }
  
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
}

async function readUsers(): Promise<User[]> {
  try {
    await initDb();
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data) as User[];
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

async function writeUsers(users: User[]): Promise<void> {
  await initDb();
  await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2), 'utf-8');
}

export async function getAllUsers(): Promise<User[]> {
  return await readUsers();
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const users = await readUsers();
  
  // Check for duplicate email
  const existingUser = users.find(u => u.email.toLowerCase() === input.email.toLowerCase());
  if (existingUser) {
    throw new Error('DUPLICATE_EMAIL');
  }
  
  const now = new Date().toISOString();
  
  const newUser: User = {
    id: Date.now().toString(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  
  users.push(newUser);
  await writeUsers(users);
  return newUser;
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await readUsers();
  return users.find(u => u.id === id) || null;
}

export async function updateUser(
  id: string,
  updates: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<User | null> {
  const users = await readUsers();
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) return null;
  
  // Check for duplicate email (excluding current user)
  if (updates.email) {
    const existingUser = users.find(
      u => u.id !== id && u.email.toLowerCase() === updates.email!.toLowerCase()
    );
    if (existingUser) {
      throw new Error('DUPLICATE_EMAIL');
    }
  }
  
  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  await writeUsers(users);
  return users[index];
}

export async function deleteUser(id: string): Promise<boolean> {
  const users = await readUsers();
  const filtered = users.filter(u => u.id !== id);
  
  if (filtered.length === users.length) return false;
  
  await writeUsers(filtered);
  return true;
}