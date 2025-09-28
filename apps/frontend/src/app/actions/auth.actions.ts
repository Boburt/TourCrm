"use server";

import { mockUsers } from "@/lib/mock-data";
import { LoginSchema, type LoginCredentials } from "@/lib/schemas/auth.schema";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function loginAction(credentials: LoginCredentials) {
  await delay(500);

  try {
    const validated = LoginSchema.parse(credentials);

    const user = mockUsers.find(
      (u) => u.email === validated.email
    );

    if (!user) {
      return {
        success: false,
        error: "Invalid email or password"
      };
    }

    const { password: _, ...userWithoutPassword } = user;

    return {
      success: true,
      data: {
        user: userWithoutPassword,
        token: `fake-jwt-token-${user.id}`,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: "Invalid credentials format",
    };
  }
}

export async function logoutAction() {
  await delay(200);
  return { success: true };
}

export async function checkAuthAction(token: string) {
  await delay(300);

  if (!token || !token.startsWith("fake-jwt-token-")) {
    return { success: false, error: "Invalid token" };
  }

  const userId = token.replace("fake-jwt-token-", "");
  const user = mockUsers.find((u) => u.id === userId);

  if (!user) {
    return { success: false, error: "User not found" };
  }

  const { password: _, ...userWithoutPassword } = user;

  return {
    success: true,
    data: { user: userWithoutPassword },
  };
}