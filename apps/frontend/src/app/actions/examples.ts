import {
  getClients,
  getBookings,
  getDashboardStats,
  loginAction,
} from "./index";

async function exampleUsage() {
  const { data: clients } = await getClients();
  console.log(`Total clients: ${clients?.length}`);

  const { data: bookings } = await getBookings();
  console.log(`Total bookings: ${bookings?.length}`);

  const { data: stats } = await getDashboardStats();
  console.log(`Dashboard stats:`, stats);

  const loginResult = await loginAction({
    email: "admin@example.com",
    password: "password",
  });

  if (loginResult.success && loginResult.data) {
    console.log(`Logged in as: ${loginResult.data.user.name}`);
  }
}

export { exampleUsage };
