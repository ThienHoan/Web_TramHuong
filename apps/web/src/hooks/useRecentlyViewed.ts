import { useState, useEffect, useCallback } from "react";
import type { Product } from "@/types/product";

interface RecentlyViewedProduct extends Product {
  viewedAt: string;
}

const STORAGE_KEY = "recentlyViewed";
const MAX_ITEMS = 8;

export function useRecentlyViewed() {
  const [products, setProducts] = useState<RecentlyViewedProduct[]>([]);

  const loadFromStorage = useCallback(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const products = JSON.parse(stored);
        // Limit to MAX_ITEMS
        return products.slice(0, MAX_ITEMS);
      }
    } catch (e) {
      console.error("Error loading recently viewed:", e);
    }
    return [];
  }, []);

  const saveToStorage = useCallback((items: RecentlyViewedProduct[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Error saving to localStorage:", e);
    }
  }, []);

  const addProduct = useCallback((product: Product) => {
    if (!product?.id) return;

    setProducts((prev) => {
      // Remove if already exists
      const filtered = prev.filter((p) => p.id !== product.id);
      // Add new product at the beginning
      const newProduct: RecentlyViewedProduct = {
        ...product,
        viewedAt: new Date().toISOString(),
      };
      const updated = [newProduct, ...filtered].slice(0, MAX_ITEMS);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const clear = useCallback(() => {
    setProducts([]);
    saveToStorage([]);
  }, [saveToStorage]);

  useEffect(() => {
    // Load from storage on mount - wrapped in setTimeout to avoid setState in effect
    const timer = setTimeout(() => {
      setProducts(loadFromStorage());
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { products, addProduct, clear };
}
