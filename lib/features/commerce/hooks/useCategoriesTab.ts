import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCategories, getSubcategories } from '../api/CommerceApiClient.ts';
import type { Category } from '../models/CategoriesResponse.ts';
import type { SubcategoryItem } from '../models/SubcategoriesResponse.ts';

export interface UseCategoriesTabResult {
  categories: Category[];
  selectedCategory: Category | null;
  selectedCategoryId: string | null;
  subcategories: SubcategoryItem[];
  isLoadingCategories: boolean;
  isLoadingSubcategories: boolean;
  categoriesError: boolean;
  subcategoriesError: boolean;
  selectCategory: (categoryId: string) => void;
  retryCategories: () => void;
  retrySubcategories: () => void;
}

export function useCategoriesTab(
  initialCategoryId?: string,
): UseCategoriesTabResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialCategoryId ?? null,
  );
  const [subcategoriesCache, setSubcategoriesCache] = useState<
    Record<string, SubcategoryItem[]>
  >({});
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingSubcategories, setIsLoadingSubcategories] = useState(false);
  const [categoriesError, setCategoriesError] = useState(false);
  const [subcategoriesError, setSubcategoriesError] = useState(false);
  const [categoriesReloadTick, setCategoriesReloadTick] = useState(0);
  const [subcategoriesReloadTick, setSubcategoriesReloadTick] = useState(0);

  const subcatRequestSeq = useRef(0);
  const cacheRef = useRef<Record<string, SubcategoryItem[]>>({});
  cacheRef.current = subcategoriesCache;

  useEffect(() => {
    if (initialCategoryId) {
      setSelectedCategoryId(initialCategoryId);
    }
  }, [initialCategoryId]);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingCategories(true);
    setCategoriesError(false);

    getCategories()
      .then(data => {
        if (!isMounted) {
          return;
        }
        setCategories(data);
        setSelectedCategoryId(current => {
          if (current && data.some(item => item._id === current)) {
            return current;
          }
          return data[0]?._id ?? null;
        });
      })
      .catch(() => {
        if (isMounted) {
          setCategoriesError(true);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingCategories(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [categoriesReloadTick]);

  useEffect(() => {
    if (!selectedCategoryId) {
      return;
    }

    if (cacheRef.current[selectedCategoryId] !== undefined) {
      setIsLoadingSubcategories(false);
      setSubcategoriesError(false);
      return;
    }

    const requestId = subcatRequestSeq.current + 1;
    subcatRequestSeq.current = requestId;
    setIsLoadingSubcategories(true);
    setSubcategoriesError(false);

    getSubcategories(selectedCategoryId)
      .then(data => {
        if (subcatRequestSeq.current !== requestId) {
          return;
        }
        setSubcategoriesCache(prev => ({
          ...prev,
          [selectedCategoryId]: data,
        }));
      })
      .catch(() => {
        if (subcatRequestSeq.current === requestId) {
          setSubcategoriesError(true);
        }
      })
      .finally(() => {
        if (subcatRequestSeq.current === requestId) {
          setIsLoadingSubcategories(false);
        }
      });
  }, [selectedCategoryId, subcategoriesReloadTick]);

  const selectedCategory = useMemo(
    () => categories.find(item => item._id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const subcategories = useMemo(
    () =>
      selectedCategoryId ? subcategoriesCache[selectedCategoryId] ?? [] : [],
    [selectedCategoryId, subcategoriesCache],
  );

  const selectCategory = useCallback((categoryId: string) => {
    setSelectedCategoryId(categoryId);
  }, []);

  const retryCategories = useCallback(() => {
    setCategoriesReloadTick(tick => tick + 1);
  }, []);

  const retrySubcategories = useCallback(() => {
    setSubcategoriesReloadTick(tick => tick + 1);
  }, []);

  return {
    categories,
    selectedCategory,
    selectedCategoryId,
    subcategories,
    isLoadingCategories,
    isLoadingSubcategories,
    categoriesError,
    subcategoriesError,
    selectCategory,
    retryCategories,
    retrySubcategories,
  };
}
