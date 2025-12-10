import { ShakitDoc, UserDoc } from "../types";
import { generateId } from "./utils";

// In-memory / LocalStorage simulation
const STORAGE_KEY_SHAKITS = "shakit_docs";
const STORAGE_KEY_USER = "shakit_user";

export const mockAuth = {
  login: async (): Promise<UserDoc> => {
    const user: UserDoc = {
      uid: "user_123",
      handle: "@demo_user",
      displayName: "Demo User",
      photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
      createdAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    return user;
  },
  getCurrentUser: (): UserDoc | null => {
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    return stored ? JSON.parse(stored) : null;
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY_USER);
  }
};

export const mockDb = {
  getShakits: async (): Promise<ShakitDoc[]> => {
    const stored = localStorage.getItem(STORAGE_KEY_SHAKITS);
    return stored ? JSON.parse(stored) : [];
  },
  
  getShakit: async (id: string): Promise<ShakitDoc | null> => {
    const docs = await mockDb.getShakits();
    return docs.find(d => d.id === id) || null;
  },

  saveShakit: async (doc: ShakitDoc): Promise<void> => {
    const docs = await mockDb.getShakits();
    const index = docs.findIndex(d => d.id === doc.id);
    if (index >= 0) {
      docs[index] = doc;
    } else {
      docs.push(doc);
    }
    localStorage.setItem(STORAGE_KEY_SHAKITS, JSON.stringify(docs));
  },

  createShakit: async (ownerId: string): Promise<ShakitDoc> => {
    const newDoc: ShakitDoc = {
      id: generateId(),
      ownerId,
      handle: `@demo_${generateId()}`,
      title: "Untitled Shakit",
      isPublic: true,
      items: [],
      backgroundColor: "#ffffff",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      likeCount: 0,
    };
    await mockDb.saveShakit(newDoc);
    return newDoc;
  }
};
