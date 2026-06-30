import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { loadAllCardImages, storeCardImages, clearAllCardImages } from "../lib/cardImageDB";

interface CardImagesContextValue {
  imageUrls: Map<number, string>;
  uploadImages: (files: File[]) => Promise<{ saved: number; skipped: string[] }>;
  clearImages: () => Promise<void>;
  isLoading: boolean;
}

const CardImagesContext = createContext<CardImagesContextValue>({
  imageUrls: new Map(),
  uploadImages: async () => ({ saved: 0, skipped: [] }),
  clearImages: async () => {},
  isLoading: true,
});

export function CardImagesProvider({ children }: { children: React.ReactNode }) {
  const [imageUrls, setImageUrls] = useState<Map<number, string>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllCardImages()
      .then(setImageUrls)
      .finally(() => setIsLoading(false));
  }, []);

  const uploadImages = useCallback(async (files: File[]) => {
    const entries: { id: number; blob: Blob }[] = [];
    const skipped: string[] = [];

    for (const file of files) {
      const match = file.name.match(/^(\d+)\.(png|jpg|jpeg|webp)$/i);
      if (!match) {
        skipped.push(file.name);
        continue;
      }
      const id = parseInt(match[1], 10);
      if (id < 1 || id > 360) {
        skipped.push(file.name);
        continue;
      }
      entries.push({ id, blob: file });
    }

    if (entries.length > 0) {
      await storeCardImages(entries);
      const fresh = await loadAllCardImages();
      setImageUrls(fresh);
    }

    return { saved: entries.length, skipped };
  }, []);

  const clearImages = useCallback(async () => {
    await clearAllCardImages();
    setImageUrls(new Map());
  }, []);

  return (
    <CardImagesContext.Provider value={{ imageUrls, uploadImages, clearImages, isLoading }}>
      {children}
    </CardImagesContext.Provider>
  );
}

export function useCardImages() {
  return useContext(CardImagesContext);
}
