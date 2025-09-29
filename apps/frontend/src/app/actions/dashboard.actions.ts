"use server";

import { mockClients, mockBookings, mockTours } from "@/lib/mock-data";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getDashboardStats() {
  await delay(400);

  const totalClients = mockClients.length;
  const activeClients = mockClients.filter((c) => c.status === "active").length;

  const totalBookings = mockBookings.length;
  const confirmedBookings = mockBookings.filter(
    (b) => b.status === "confirmed"
  ).length;
  const pendingBookings = mockBookings.filter(
    (b) => b.status === "pending"
  ).length;

  const totalRevenue = mockBookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const totalTours = mockTours.length;
  const activeTours = mockTours.filter((t) => t.status === "scheduled").length;

  const currentDate = new Date();
  const lastMonthDate = new Date(currentDate);
  lastMonthDate.setMonth(currentDate.getMonth() - 1);

  const recentBookings = mockBookings.filter(
    (b) => new Date(b.createdAt) >= lastMonthDate
  ).length;

  return {
    success: true,
    data: {
      clients: {
        total: totalClients,
        active: activeClients,
        growth: Math.floor(Math.random() * 20) + 5,
      },
      bookings: {
        total: totalBookings,
        confirmed: confirmedBookings,
        pending: pendingBookings,
        recent: recentBookings,
      },
      revenue: {
        total: totalRevenue,
        currency: "USD",
        growth: Math.floor(Math.random() * 15) + 10,
      },
      tours: {
        total: totalTours,
        active: activeTours,
      },
    },
  };
}

export async function getRevenueChartData(
  period: "week" | "month" | "year" = "month"
) {
  await delay(350);

  const dataPoints = period === "week" ? 7 : period === "month" ? 30 : 12;
  const data = Array.from({ length: dataPoints }, (_, i) => {
    const date = new Date();

    if (period === "week") {
      date.setDate(date.getDate() - (dataPoints - 1 - i));
    } else if (period === "month") {
      date.setDate(date.getDate() - (dataPoints - 1 - i));
    } else {
      date.setMonth(date.getMonth() - (dataPoints - 1 - i));
    }

    return {
      date: date.toISOString().split("T")[0],
      revenue: Math.floor(Math.random() * 50000) + 10000,
      bookings: Math.floor(Math.random() * 30) + 5,
    };
  });

  return {
    success: true,
    data,
  };
}

export async function getTopClients(limit: number = 10) {
  await delay(300);

  const sortedClients = [...mockClients]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, limit)
    .map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      totalSpent: c.totalSpent,
      totalBookings: c.totalBookings,
      segment: c.segment,
    }));

  return {
    success: true,
    data: sortedClients,
  };
}

export async function getRecentActivity(limit: number = 20) {
  await delay(300);

  const activities = mockBookings
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit)
    .map((b) => {
      const client = mockClients.find((c) => c.id === b.clientId);
      return {
        id: b.id,
        type: "booking",
        description: `New booking ${b.bookingNumber}`,
        client: client ? `${client.firstName} ${client.lastName}` : "Unknown",
        amount: b.totalPrice,
        status: b.status,
        createdAt: b.createdAt,
      };
    });

  return {
    success: true,
    data: activities,
  };
}
