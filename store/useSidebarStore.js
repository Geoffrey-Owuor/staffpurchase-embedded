import { createContext, useContext } from "react";
import { create } from "zustand";
import {
  NAV_LAYOUT_COOKIE,
  NAV_LAYOUT_MAX_AGE,
  SIDEBAR_OPEN_COOKIE,
} from "@/utils/navLayout";

export const useSidebarStore = create((set) => ({
  // State
  // null until the user toggles in this tab - until then it comes from the
  // sidebar_open cookie the server read (see useSidebarOpen)
  sidebarOpen: null,
  // null until the user toggles in this tab - until then the layout comes
  // from the nav_layout cookie the server read (see useShowTopbar)
  showTopbar: null,

  // Setters
  // Remembered in a cookie like the layout below, so the next page load
  // renders the sidebar the way the user left it
  setSidebarOpen: (isOpen) => {
    document.cookie = `${SIDEBAR_OPEN_COOKIE}=${
      isOpen ? "1" : "0"
    }; path=/; max-age=${NAV_LAYOUT_MAX_AGE}; samesite=lax`;
    set({ sidebarOpen: isOpen });
  },
  // Also remembers the choice in a cookie, so the next full page load is
  // server-rendered in the same layout (no flash, no hydration mismatch -
  // unlike zustand's persist middleware, which only knows after hydration)
  setShowTopbar: (isShow) => {
    document.cookie = `${NAV_LAYOUT_COOKIE}=${
      isShow ? "topbar" : "sidebar"
    }; path=/; max-age=${NAV_LAYOUT_MAX_AGE}; samesite=lax`;
    set({ showTopbar: isShow });
  },
}));

// The layout the server rendered with (from the cookie), provided by
// ReusableLayoutShell.
export const InitialTopbarContext = createContext(false);

// Topbar or sidebar view: this tab's choice once made, otherwise the
// server's cookie value - identical on the server and the first client
// render.
export function useShowTopbar() {
  const showTopbar = useSidebarStore((state) => state.showTopbar);
  const initialShowTopbar = useContext(InitialTopbarContext);
  return showTopbar ?? initialShowTopbar;
}

// Whether the server rendered the sidebar expanded (from the cookie),
// provided by ReusableLayoutShell.
export const InitialSidebarOpenContext = createContext(true);

// Sidebar expanded or collapsed: this tab's choice once made, otherwise the
// server's cookie value. Read it with this, never
// useSidebarStore((s) => s.sidebarOpen), which is null until a toggle.
export function useSidebarOpen() {
  const sidebarOpen = useSidebarStore((state) => state.sidebarOpen);
  const initialSidebarOpen = useContext(InitialSidebarOpenContext);
  return sidebarOpen ?? initialSidebarOpen;
}
