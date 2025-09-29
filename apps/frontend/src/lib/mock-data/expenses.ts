import { faker } from "../faker";
import {
  Expense,
  ExpenseCategory,
  ExpenseStatus,
} from "../schemas/expense.schema";
import { mockUsers } from "./users";

const categories: ExpenseCategory[] = [
  "accommodation",
  "transportation",
  "meals",
  "guides",
  "marketing",
  "office",
  "utilities",
  "salaries",
  "commissions",
  "insurance",
  "taxes",
  "maintenance",
  "supplies",
  "entertainment",
  "professional_services",
  "other",
];

const statuses: ExpenseStatus[] = ["pending", "approved", "rejected", "paid"];

const paymentMethods = [
  "cash",
  "card",
  "bank_transfer",
  "online",
  "other",
] as const;

const vendors: Record<ExpenseCategory, string[]> = {
  accommodation: [
    "Hilton Hotels",
    "Hyatt",
    "Marriott",
    "Radisson",
    "Local Inn",
  ],
  transportation: [
    "Uzairways",
    "Turkish Airlines",
    "Uber",
    "Yandex Taxi",
    "Bus Company",
  ],
  meals: [
    "Restaurant Afsona",
    "Cafe Central",
    "Food Delivery",
    "Catering Service",
  ],
  guides: ["Guide Services Co", "Tourism Experts", "Local Guide Association"],
  marketing: [
    "Google Ads",
    "Facebook Marketing",
    "Instagram Promotion",
    "Billboard Co",
  ],
  office: ["Office Depot", "Staples", "Local Supplier", "Amazon Business"],
  utilities: [
    "UzElectric",
    "Gas Company",
    "Water Services",
    "Internet Provider",
  ],
  salaries: ["Payroll Department", "HR Services"],
  commissions: ["Sales Team", "Partner Network", "Agent Commission"],
  insurance: [
    "Insurance Company A",
    "Health Insurance Corp",
    "Travel Insurance Ltd",
  ],
  taxes: ["Tax Authority", "VAT Payment", "Income Tax"],
  maintenance: ["Maintenance Services", "Repair Co", "IT Support"],
  supplies: ["Supplies Store", "Wholesale Supplier", "Office Mart"],
  entertainment: ["Entertainment Corp", "Event Organizer", "Venue Rental"],
  professional_services: [
    "Consulting Firm",
    "Legal Services",
    "Accounting Firm",
  ],
  other: ["Miscellaneous Vendor", "Various Suppliers"],
};

export function generateExpense(): Expense {
  const category = faker.helpers.arrayElement(categories);
  const vendor = faker.helpers.arrayElement(vendors[category]);
  const createdAt = faker.date.past({ years: 1 });
  const date = faker.date.between({
    from: new Date(createdAt.getTime() - 7 * 24 * 60 * 60 * 1000),
    to: new Date(createdAt.getTime() + 7 * 24 * 60 * 60 * 1000),
  });

  const status = faker.helpers.weightedArrayElement([
    { value: "paid" as const, weight: 5 },
    { value: "approved" as const, weight: 2 },
    { value: "pending" as const, weight: 2 },
    { value: "rejected" as const, weight: 1 },
  ]);

  const amount = faker.number.int({
    min: 50000,
    max:
      category === "salaries"
        ? 10000000
        : category === "accommodation"
          ? 5000000
          : 2000000,
  });

  const managers = mockUsers.filter(
    (u) => u.role === "manager" || u.role === "admin"
  );
  const allUsers = mockUsers.filter(
    (u) => u.role === "agent" || u.role === "manager" || u.role === "admin"
  );

  const createdBy = faker.helpers.arrayElement(allUsers).id;
  const approvedBy =
    status === "approved" || status === "paid"
      ? faker.helpers.arrayElement(managers).id
      : undefined;
  const approvedAt = approvedBy
    ? faker.date.between({
        from: new Date(Math.min(createdAt.getTime(), date.getTime())),
        to: new Date(Math.max(createdAt.getTime(), date.getTime())),
      })
    : undefined;
  const paidBy =
    status === "paid" ? faker.helpers.arrayElement(managers).id : undefined;
  const paidAt =
    status === "paid"
      ? faker.date.between({
          from: approvedAt || createdAt,
          to: new Date(Math.max(
            (approvedAt || createdAt).getTime(),
            new Date().getTime()
          )),
        })
      : undefined;

  return {
    id: faker.string.uuid(),
    category,
    amount,
    currency: "UZS",
    description: faker.helpers.arrayElement([
      `${vendor} - ${category} expense`,
      `Payment for ${category} services`,
      `${vendor} invoice`,
      `Monthly ${category} cost`,
      `${category.charAt(0).toUpperCase() + category.slice(1)} - ${vendor}`,
    ]),
    vendor,
    date,
    status,
    paymentMethod: faker.helpers.arrayElement(paymentMethods),
    receiptUrl: faker.datatype.boolean({ probability: 0.4 })
      ? faker.image.url()
      : undefined,
    reference: faker.datatype.boolean({ probability: 0.6 })
      ? `REF-${faker.string.alphanumeric(10).toUpperCase()}`
      : undefined,
    notes: faker.datatype.boolean({ probability: 0.3 })
      ? faker.lorem.sentence()
      : undefined,
    approvedBy,
    approvedAt,
    paidBy,
    paidAt,
    createdBy,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateExpenses(count: number = 120): Expense[] {
  const expenses: Expense[] = [];

  for (let i = 0; i < count; i++) {
    expenses.push(generateExpense());
  }

  return expenses.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const mockExpenses = generateExpenses();
