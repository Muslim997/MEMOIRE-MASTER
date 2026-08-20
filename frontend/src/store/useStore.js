import { create } from 'zustand';

export const useStore = create((set) => ({
  alertesCount:   0,
  setAlertesCount:(n) => set({ alertesCount: n }),
  parcelleActive: null,
  setParcelleActive: (p) => set({ parcelleActive: p }),
  sidebarOpen:    false,
  toggleSidebar:  () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar:   () => set({ sidebarOpen: false }),
  climatActuel:   null,
  setClimatActuel:(d) => set({ climatActuel: d }),
}));
