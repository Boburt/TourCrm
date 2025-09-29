import { faker } from "../faker";
import { User, UserRole } from "../schemas/user.schema";

const userRoles: UserRole[] = [
  "admin",
  "agent",
  "manager",
  "representative",
  "guide",
  "finance",
];

export function generateUser(role?: UserRole): User {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    role: role || faker.helpers.arrayElement(userRoles),
    avatar: faker.image.avatar(),
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent({ days: 30 }),
  };
}

export function generateUsers(count: number = 15): User[] {
  const users: User[] = [];

  users.push({
    id: "admin-001",
    email: "hr.admin@company.com",
    name: "HR Admin",
    role: "admin",
    avatar: faker.image.avatar(),
    password: "password123",
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent({ days: 30 }),
  });

  users.push({
    id: "manager-001",
    email: "manager@company.com",
    name: "Tour Manager",
    role: "manager",
    avatar: faker.image.avatar(),
    password: "password123",
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent({ days: 30 }),
  });

  users.push({
    id: "agent-001",
    email: "agent@company.com",
    name: "Sales Agent",
    role: "agent",
    avatar: faker.image.avatar(),
    password: "password123",
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent({ days: 30 }),
  });

  for (let i = 0; i < count - 3; i++) {
    users.push(generateUser());
  }

  return users;
}

export const mockUsers = generateUsers();
