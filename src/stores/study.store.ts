import { create } from "zustand";

type StudyState = {
  feedProgressPaused: boolean;
  setFeedProgressPaused: (paused: boolean) => void;
  activeCardIndex: number;
  setActiveCardIndex: (index: number) => void;
  sessionMuted: boolean;
  setSessionMuted: (muted: boolean) => void;
  markerActive: boolean;
  setMarkerActive: (active: boolean) => void;
};

export const useStudyStore = create<StudyState>((set) => ({
  feedProgressPaused: false,
  setFeedProgressPaused: (paused) => set({ feedProgressPaused: paused }),
  activeCardIndex: 0,
  setActiveCardIndex: (index) => set({ activeCardIndex: index }),
  sessionMuted: false,
  setSessionMuted: (muted) => set({ sessionMuted: muted }),
  markerActive: false,
  setMarkerActive: (active) => set({ markerActive: active }),
}));
