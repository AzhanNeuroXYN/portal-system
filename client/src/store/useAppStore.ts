import { create } from 'zustand';
import { useThemeStore } from './themeStore.js';

interface AppState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (isOpen: boolean) => set({ isSidebarOpen: isOpen }),
  theme: useThemeStore.getState().theme,
  toggleTheme: () => {
    useThemeStore.getState().toggleTheme();
    set({ theme: useThemeStore.getState().theme });
  },
}));

// Subscribe to theme store updates to keep useAppStore in sync
useThemeStore.subscribe((state) => {
  useAppStore.setState({ theme: state.theme });
});
