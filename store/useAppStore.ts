import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DeconstructionResult, RegenerationResult, HistoryItem } from "@/lib/schemas";

interface AppState {
  // Current session
  originalText: string;
  isDeconstructing: boolean;
  isRegenerating: boolean;
  isOcrProcessing: boolean;
  ocrSource: boolean; // whether current text came from OCR
  deconstructionResult: DeconstructionResult | null;
  regenerationResult: RegenerationResult | null;

  // Settings
  geminiApiKey: string;
  mcpToken: string;

  // History
  history: HistoryItem[];

  // Actions
  setOriginalText: (text: string) => void;
  setIsDeconstructing: (v: boolean) => void;
  setIsRegenerating: (v: boolean) => void;
  setIsOcrProcessing: (v: boolean) => void;
  setOcrSource: (v: boolean) => void;
  setDeconstructionResult: (result: DeconstructionResult | null) => void;
  setRegenerationResult: (result: RegenerationResult | null) => void;
  setGeminiApiKey: (key: string) => void;
  setMcpToken: (token: string) => void;
  addHistoryItem: (item: HistoryItem) => void;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;
  resetSession: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      originalText: "",
      isDeconstructing: false,
      isRegenerating: false,
      isOcrProcessing: false,
      ocrSource: false,
      deconstructionResult: null,
      regenerationResult: null,
      geminiApiKey: "",
      mcpToken: "",
      history: [],

      setOriginalText: (text) => set({ originalText: text }),
      setIsDeconstructing: (v) => set({ isDeconstructing: v }),
      setIsRegenerating: (v) => set({ isRegenerating: v }),
      setIsOcrProcessing: (v) => set({ isOcrProcessing: v }),
      setOcrSource: (v) => set({ ocrSource: v }),
      setDeconstructionResult: (result) => set({ deconstructionResult: result }),
      setRegenerationResult: (result) => set({ regenerationResult: result }),
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),
      setMcpToken: (token) => set({ mcpToken: token }),
      addHistoryItem: (item) =>
        set((state) => ({
          history: [item, ...state.history].slice(0, 50),
        })),
      removeHistoryItem: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),
      clearHistory: () => set({ history: [] }),
      resetSession: () =>
        set({
          originalText: "",
          deconstructionResult: null,
          regenerationResult: null,
          isDeconstructing: false,
          isRegenerating: false,
          isOcrProcessing: false,
          ocrSource: false,
        }),
    }),
    {
      name: "novel-deconstruct-studio",
      partialize: (state) => ({
        geminiApiKey: state.geminiApiKey,
        mcpToken: state.mcpToken,
        history: state.history,
      }),
    }
  )
);
