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

  users.push(generateUser("admin"));
  users.push(generateUser("manager"));
  users.push(generateUser("finance"));

  for (let i = 0; i < count - 3; i++) {
    users.push(generateUser());
  }

  return users;
}

export const mockUsers = generateUsers();