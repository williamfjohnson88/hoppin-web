import { create } from "zustand";

interface FilterState {
  categorySlug: string | null;
  regions: string[];
  streamSize: "small" | "medium" | "large" | null;
  tags: string[];
  searchQuery: string;

  setCategory: (slug: string | null) => void;
  setRegions: (regions: string[]) => void;
  toggleRegion: (region: string) => void;
  setStreamSize: (size: FilterState["streamSize"]) => void;
  setTags: (tags: string[]) => void;
  toggleTag: (tag: string) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

const initialState = {
  categorySlug: null,
  regions: [] as string[],
  streamSize: null as FilterState["streamSize"],
  tags: [] as string[],
  searchQuery: "",
};

export const useFilterStore = create<FilterState>((set, get) => ({
  ...initialState,

  setCategory: (slug) => set({ categorySlug: slug }),

  setRegions: (regions) => set({ regions }),

  toggleRegion: (region) => {
    const current = get().regions;
    set({
      regions: current.includes(region)
        ? current.filter((r) => r !== region)
        : [...current, region],
    });
  },

  setStreamSize: (size) => set({ streamSize: size }),

  setTags: (tags) => set({ tags }),

  toggleTag: (tag) => {
    const current = get().tags;
    set({
      tags: current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag],
    });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  resetFilters: () => set(initialState),
}));
