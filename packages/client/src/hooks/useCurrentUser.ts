import { create } from "zustand";
import { User } from "../types";
import { api, setCurrentUserId } from "../api/client";

interface UserState {
  user: User | null;
  users: User[];
  switchUser: (userId: string) => Promise<void>;
  loadUsers: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  users: [],
  loadUsers: async () => {
    const users = await api<User[]>("/users");
    set({ users });
    if (users.length > 0 && !get().user) {
      setCurrentUserId(users[0].id);
      set({ user: users[0] });
    }
  },
  switchUser: async (userId: string) => {
    setCurrentUserId(userId);
    const user = await api<User>("/users/me");
    set({ user });
  },
}));
