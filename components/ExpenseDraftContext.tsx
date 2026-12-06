"use client";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
interface Draft {
  amount: string;
  category: string;
  description: string;
  date: string;
}
const empty: Draft = { amount: "50", category: "", description: "", date: "" };
const Context = createContext<{
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
} | null>(null);
export function ExpenseDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(empty);
  return (
    <Context.Provider value={{ draft, setDraft }}>{children}</Context.Provider>
  );
}
export function useExpenseDraft() {
  const context = useContext(Context);
  const [local, setLocal] = useState<Draft>(empty);
  const { draft, setDraft } = context || { draft: local, setDraft: setLocal };
  const set =
    <K extends keyof Draft>(key: K) =>
    (value: string) =>
      setDraft((prev) => ({ ...prev, [key]: value }));
  return {
    ...draft,
    setAmount: set("amount"),
    setCategory: set("category"),
    setDescription: set("description"),
    setDate: set("date"),
  };
}
