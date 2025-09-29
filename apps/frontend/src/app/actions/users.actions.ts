"use server";

import { revalidatePath } from "next/cache";
import { mockUsers } from "@/lib/mock-data";
import {
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  type User,
  type CreateUser,
  type UpdateUser,
} from "@/lib/schemas/user.schema";

const users: User[] = [...mockUsers];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getUsers() {
  await delay(300);
  return { success: true, data: users };
}

export async function getUserById(id: string) {
  await delay(200);
  const user = users.find((u) => u.id === id);

  if (!user) {
    return { success: false, error: "User not found" };
  }

  return { success: true, data: user };
}

export async function getUserByEmail(email: string) {
  await delay(200);
  const user = users.find((u) => u.email === email);

  if (!user) {
    return { success: false, error: "User not found" };
  }

  return { success: true, data: user };
}

export async function createUser(data: CreateUser) {
  await delay(400);

  try {
    const validated = CreateUserSchema.parse(data);

    const existingUser = users.find((u) => u.email === validated.email);
    if (existingUser) {
      return { success: false, error: "User with this email already exists" };
    }

    const newUser: User = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(newUser);
    revalidatePath("/users");

    return { success: true, data: newUser };
  } catch (error) {
    return { success: false, error: "Invalid user data" };
  }
}

export async function updateUser(data: UpdateUser) {
  await delay(400);

  try {
    const validated = UpdateUserSchema.parse(data);
    const index = users.findIndex((u) => u.id === validated.id);

    if (index === -1) {
      return { success: false, error: "User not found" };
    }

    users[index] = {
      ...users[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/users");
    revalidatePath(`/users/${validated.id}`);

    return { success: true, data: users[index] };
  } catch (error) {
    return { success: false, error: "Invalid user data" };
  }
}

export async function deleteUser(id: string) {
  await delay(300);

  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    return { success: false, error: "User not found" };
  }

  users.splice(index, 1);
  revalidatePath("/users");

  return { success: true };
}

export async function getUsersByRole(role: string) {
  await delay(250);
  const filtered = users.filter((u) => u.role === role);
  return { success: true, data: filtered };
}
