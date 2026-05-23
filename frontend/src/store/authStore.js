import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginRequest, registerRequest } from '../api/auth';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,

      login: async (email, password) => {
        const data = await loginRequest(email, password);
        set({ user: data.user, token: data.token });
        return data;
      },

      register: async (name, email, password) => {
        const data = await registerRequest(name, email, password);
        set({ user: data.user, token: data.token });
        return data;
      },

      logout: () => set({ user: null, token: null }),
    }),
    { name: 'sugarlane-auth' }
  )
);

export default useAuthStore;
