import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PRODUCTS } from '../../src/data/products';
import type { ChatMessage, Product, ProductCategory, UserProfile } from '../../src/types';
import { getMongoStatus } from '../config/db';
import { ChatSessionModel, ProductModel, UserModel } from '../models/schemas';

export interface StoredUserRecord extends UserProfile {
  passwordHash: string;
}

export interface StoredChatSession {
  sessionId: string;
  userId?: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface LocalStoreFile {
  users: StoredUserRecord[];
  chatSessions: StoredChatSession[];
}

const STORE_FILE = path.resolve(process.cwd(), '.findora-data.json');

let memoryStore: LocalStoreFile = {
  users: [],
  chatSessions: [],
};

function loadLocalStore(): LocalStoreFile {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalStoreFile>;
      memoryStore = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        chatSessions: Array.isArray(parsed.chatSessions) ? parsed.chatSessions : [],
      };
    }
  } catch {
    // Keep current in-memory state if read fails
  }
  return memoryStore;
}

function saveLocalStore(): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

loadLocalStore();

export async function seedCatalogIfNeeded(): Promise<void> {
  if (!getMongoStatus()) return;
  const count = await ProductModel.countDocuments();
  if (count === 0) {
    await ProductModel.insertMany(PRODUCTS);
  }
}

export async function getAllProducts(): Promise<Product[]> {
  if (getMongoStatus()) {
    const docs = await ProductModel.find().lean();
    if (docs.length > 0) {
      return docs.map((d) => ({ ...d } as unknown as Product));
    }
  }
  return PRODUCTS;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (getMongoStatus()) {
    const doc = await ProductModel.findOne({ id }).lean();
    if (doc) return doc as unknown as Product;
  }
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

export async function findUserByEmail(email: string): Promise<StoredUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (getMongoStatus()) {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: String(doc.name),
      email: String(doc.email),
      passwordHash: String(doc.passwordHash),
      savedProductIds: (doc.savedProductIds as string[]) ?? [],
      compareProductIds: (doc.compareProductIds as string[]) ?? [],
      recentSearches: (doc.recentSearches as string[]) ?? [],
      recentlyViewedIds: (doc.recentlyViewedIds as string[]) ?? [],
      preferences: {
        preferredCategories: (doc.preferences?.preferredCategories as ProductCategory[]) ?? [],
        defaultBudgetMax: Number(doc.preferences?.defaultBudgetMax ?? 80000),
        prioritizeValue: Boolean(doc.preferences?.prioritizeValue ?? true),
      },
    };
  }
  return memoryStore.users.find((u) => u.email === normalized) ?? null;
}

export async function findUserById(id: string): Promise<StoredUserRecord | null> {
  if (getMongoStatus()) {
    try {
      const doc = await UserModel.findById(id).lean();
      if (!doc) return null;
      return {
        id: String(doc._id),
        name: String(doc.name),
        email: String(doc.email),
        passwordHash: String(doc.passwordHash),
        savedProductIds: (doc.savedProductIds as string[]) ?? [],
        compareProductIds: (doc.compareProductIds as string[]) ?? [],
        recentSearches: (doc.recentSearches as string[]) ?? [],
        recentlyViewedIds: (doc.recentlyViewedIds as string[]) ?? [],
        preferences: {
          preferredCategories: (doc.preferences?.preferredCategories as ProductCategory[]) ?? [],
          defaultBudgetMax: Number(doc.preferences?.defaultBudgetMax ?? 80000),
          prioritizeValue: Boolean(doc.preferences?.prioritizeValue ?? true),
        },
      };
    } catch {
      return null;
    }
  }
  return memoryStore.users.find((u) => u.id === id) ?? null;
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string
): Promise<StoredUserRecord> {
  const normalized = email.trim().toLowerCase();
  const baseUser: Omit<StoredUserRecord, 'id'> = {
    name: name.trim(),
    email: normalized,
    passwordHash,
    savedProductIds: [],
    compareProductIds: [],
    recentSearches: [],
    recentlyViewedIds: [],
    preferences: {
      preferredCategories: ['Laptops', 'Smartphones', 'Audio'],
      defaultBudgetMax: 60000,
      prioritizeValue: true,
    },
  };

  if (getMongoStatus()) {
    const created = await UserModel.create(baseUser);
    return { ...baseUser, id: String(created._id) };
  }

  const record: StoredUserRecord = {
    id: `usr_${crypto.randomUUID()}`,
    ...baseUser,
  };
  memoryStore.users.push(record);
  saveLocalStore();
  return record;
}

export async function updateUserState(
  userId: string,
  patch: Partial<Omit<StoredUserRecord, 'id' | 'email' | 'passwordHash'>>
): Promise<StoredUserRecord | null> {
  if (getMongoStatus()) {
    const updated = await UserModel.findByIdAndUpdate(
      userId,
      { $set: patch },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      name: String(updated.name),
      email: String(updated.email),
      passwordHash: String(updated.passwordHash),
      savedProductIds: (updated.savedProductIds as string[]) ?? [],
      compareProductIds: (updated.compareProductIds as string[]) ?? [],
      recentSearches: (updated.recentSearches as string[]) ?? [],
      recentlyViewedIds: (updated.recentlyViewedIds as string[]) ?? [],
      preferences: {
        preferredCategories: (updated.preferences?.preferredCategories as ProductCategory[]) ?? [],
        defaultBudgetMax: Number(updated.preferences?.defaultBudgetMax ?? 80000),
        prioritizeValue: Boolean(updated.preferences?.prioritizeValue ?? true),
      },
    };
  }

  const idx = memoryStore.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  memoryStore.users[idx] = {
    ...memoryStore.users[idx],
    ...patch,
  };
  saveLocalStore();
  return memoryStore.users[idx];
}

export async function saveChatSession(session: StoredChatSession): Promise<void> {
  if (getMongoStatus()) {
    await ChatSessionModel.findOneAndUpdate(
      { sessionId: session.sessionId },
      { $set: session },
      { upsert: true }
    );
    return;
  }

  const idx = memoryStore.chatSessions.findIndex((s) => s.sessionId === session.sessionId);
  if (idx >= 0) {
    memoryStore.chatSessions[idx] = session;
  } else {
    memoryStore.chatSessions.unshift(session);
  }
  memoryStore.chatSessions = memoryStore.chatSessions.slice(0, 30);
  saveLocalStore();
}

export async function getUserChatSessions(userId: string): Promise<StoredChatSession[]> {
  if (getMongoStatus()) {
    const docs = await ChatSessionModel.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(15)
      .lean();
    return docs.map((d) => ({
      sessionId: String(d.sessionId),
      userId: d.userId ? String(d.userId) : undefined,
      title: String(d.title),
      updatedAt: String(d.updatedAt ?? new Date().toISOString()),
      messages: (d.messages as ChatMessage[]) ?? [],
    }));
  }
  return memoryStore.chatSessions.filter((s) => s.userId === userId);
}

export function sanitizeUser(record: StoredUserRecord): UserProfile {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    savedProductIds: record.savedProductIds,
    compareProductIds: record.compareProductIds,
    recentSearches: record.recentSearches,
    recentlyViewedIds: record.recentlyViewedIds,
    preferences: record.preferences,
  };
}
