import { z } from "zod";

export const userRoleSchema = z.enum([
  "admin",
  "agent",
  "manager",
  "representative",
  "guide",
  "finance",
]);

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1),
  role: userRoleSchema,
  avatar: z.string().url().optional(),
  password: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const createUserSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateUserSchema = userSchema.partial().required({ id: true });

export type UserRole = z.infer<typeof userRoleSchema>;
export type User = z.infer<typeof userSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type UpdateUserData = z.infer<typeof updateUserSchema>;

export const UserSchema = userSchema;
export const CreateUserSchema = createUserSchema;
export const UpdateUserSchema = updateUserSchema;
