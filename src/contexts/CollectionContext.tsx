import React, { createContext, useContext } from "react";
import { useCollection } from "../hooks/useCollection";

type CollectionValue = ReturnType<typeof useCollection>;

const CollectionContext = createContext<CollectionValue | null>(null);

export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const value = useCollection();
  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollectionContext() {
  const ctx = useContext(CollectionContext);
  if (!ctx) {
    throw new Error("useCollectionContext must be used within a CollectionProvider");
  }
  return ctx;
}
