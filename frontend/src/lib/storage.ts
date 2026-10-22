export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  joinedAt: string;
  token?: string;
  isAdmin?: boolean;
}

const FAVORITES_KEY = "tqt_favorites";
const RECENTS_KEY = "tqt_recents";
const USER_KEY = "tqt_user";
const AI_HISTORY_KEY = "tqt_ai_image_history";

export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : ["image-enhancer", "pdf-merge", "ai-image", "qr-code"];
  } catch {
    return ["image-enhancer", "pdf-merge", "ai-image", "qr-code"];
  }
}

export function toggleFavorite(toolId: string): string[] {
  try {
    const favs = getFavorites();
    const exists = favs.includes(toolId);
    const updated = exists ? favs.filter((id) => id !== toolId) : [...favs, toolId];
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("tqt_storage_update"));
    return updated;
  } catch {
    return [];
  }
}

export function isFavorite(toolId: string): boolean {
  return getFavorites().includes(toolId);
}

export function getRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecent(toolId: string): void {
  try {
    const recents = getRecents().filter((id) => id !== toolId);
    const updated = [toolId, ...recents].slice(0, 10);
    localStorage.setItem(RECENTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("tqt_storage_update"));
  } catch {
    /* ignore */
  }
}

export function getUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setUser(user: UserProfile | null): void {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
    window.dispatchEvent(new Event("tqt_auth_update"));
  } catch {
    /* ignore */
  }
}

export interface GeneratedImageItem {
  id: string;
  url: string;
  prompt: string;
  style?: string;
  aspectRatio?: string;
  createdAt: string;
}

export function getAiImageHistory(): GeneratedImageItem[] {
  try {
    const raw = localStorage.getItem(AI_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAiImage(item: Omit<GeneratedImageItem, "id" | "createdAt">): GeneratedImageItem[] {
  try {
    const history = getAiImageHistory();
    const newItem: GeneratedImageItem = {
      ...item,
      id: "img_" + Date.now(),
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = [newItem, ...history].slice(0, 20);
    localStorage.setItem(AI_HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}
