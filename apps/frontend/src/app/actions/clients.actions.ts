"use server";

import { revalidatePath } from "next/cache";
import { mockClients } from "@/lib/mock-data";
import {
  ClientSchema,
  CreateClientSchema,
  UpdateClientSchema,
  type Client,
  type CreateClient,
  type UpdateClient,
} from "@/lib/schemas/client.schema";

const clients: Client[] = [...mockClients];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getClients() {
  await delay(300);
  return { success: true, data: clients };
}

export async function getClientById(id: string) {
  await delay(200);
  const client = clients.find((c) => c.id === id);

  if (!client) {
    return { success: false, error: "Client not found" };
  }

  return { success: true, data: client };
}

export async function createClient(data: CreateClient) {
  await delay(400);

  try {
    const validated = CreateClientSchema.parse(data);
    const newClient: Client = {
      ...validated,
      id: crypto.randomUUID(),
      totalBookings: 0,
      totalSpent: 0,
      loyaltyPoints: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    clients.push(newClient);
    revalidatePath("/clients");

    return { success: true, data: newClient };
  } catch (error) {
    return { success: false, error: "Invalid client data" };
  }
}

export async function updateClient(data: UpdateClient) {
  await delay(400);

  try {
    const validated = UpdateClientSchema.parse(data);
    const index = clients.findIndex((c) => c.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Client not found" };
    }

    const updatedClient: Client = {
      ...clients[index],
      ...validated,
      preferences: validated.preferences
        ? {
            ...clients[index].preferences,
            ...validated.preferences,
            preferredDestinations:
              validated.preferences.preferredDestinations ??
              clients[index].preferences?.preferredDestinations ??
              [],
            dietaryRestrictions:
              validated.preferences.dietaryRestrictions ??
              clients[index].preferences?.dietaryRestrictions ??
              [],
            language:
              validated.preferences.language ??
              clients[index].preferences?.language ??
              "ru",
          }
        : clients[index].preferences,
      updatedAt: new Date(),
    };

    clients[index] = updatedClient;

    revalidatePath("/clients");
    revalidatePath(`/clients/${validated.id}`);

    return { success: true, data: clients[index] };
  } catch (error) {
    return { success: false, error: "Invalid client data" };
  }
}

export async function deleteClient(id: string) {
  await delay(300);

  const index = clients.findIndex((c) => c.id === id);

  if (index === -1) {
    return { success: false, error: "Client not found" };
  }

  clients.splice(index, 1);
  revalidatePath("/clients");

  return { success: true };
}

export async function searchClients(query: string) {
  await delay(250);

  const lowerQuery = query.toLowerCase();
  const filtered = clients.filter(
    (c) =>
      c.firstName.toLowerCase().includes(lowerQuery) ||
      c.lastName.toLowerCase().includes(lowerQuery) ||
      c.email.toLowerCase().includes(lowerQuery) ||
      c.phone.includes(query)
  );

  return { success: true, data: filtered };
}

export async function getClientsBySegment(segment: string) {
  await delay(200);

  const filtered = clients.filter((c) => c.segment === segment);

  return { success: true, data: filtered };
}
