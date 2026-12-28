import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { catalog } from "../lib/data";
import { COMPARE_LIMIT_MESSAGE, sanitizeCompareIds, toggleCompare } from "../lib/compare";
import { sanitizeInquiryItems, validateQuantity, type InquiryItem } from "../lib/inquiry";
import { readJson, writeJson } from "../lib/storage";

export const COMPARE_STORAGE_KEY = "jingchuan.compare.v1";
export const INQUIRY_STORAGE_KEY = "jingchuan.inquiry.v1";
const VALID_IDS: ReadonlySet<string> = new Set(catalog.models.map((model) => model.id));

export interface ToastState { id: number; message: string; kind: "info" | "error" | "success"; }
export type CompareStatus = "added" | "removed" | "rejected";

interface StoreValue {
  compareIds: string[];
  inquiryItems: InquiryItem[];
  toast: ToastState | null;
  toggleCompareItem: (modelId: string) => CompareStatus;
  removeCompare: (modelId: string) => void;
  clearCompare: () => void;
  addInquiry: (modelId: string) => "added" | "exists";
  removeInquiry: (modelId: string) => void;
  setQuantity: (modelId: string, quantity: unknown) => void;
  clearInquiry: () => void;
  notify: (message: string, kind?: ToastState["kind"]) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [compareIds, setCompareIds] = useState<string[]>(() => sanitizeCompareIds(readJson(COMPARE_STORAGE_KEY), VALID_IDS));
  const [inquiryItems, setInquiryItems] = useState<InquiryItem[]>(() => sanitizeInquiryItems(readJson(INQUIRY_STORAGE_KEY), VALID_IDS));
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastSeq = useRef(0);

  useEffect(() => { writeJson(COMPARE_STORAGE_KEY, compareIds); }, [compareIds]);
  useEffect(() => { writeJson(INQUIRY_STORAGE_KEY, inquiryItems); }, [inquiryItems]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, kind: ToastState["kind"] = "info") => {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, message, kind });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const toggleCompareItem = useCallback((modelId: string): CompareStatus => {
    let status: CompareStatus = "removed";
    setCompareIds((current) => {
      const result = toggleCompare(current, modelId, VALID_IDS);
      if (result.rejected) { status = "rejected"; notify(COMPARE_LIMIT_MESSAGE, "error"); return current; }
      if (result.added) { status = "added"; notify(`已加入对照：${modelId}（${result.next.length}/3）`, "success"); }
      if (result.removed) { status = "removed"; notify(`已移出对照：${modelId}`, "info"); }
      return result.next;
    });
    return status;
  }, [notify]);

  const removeCompare = useCallback((modelId: string) => {
    setCompareIds((current) => current.filter((id) => id !== modelId));
  }, []);
  const clearCompare = useCallback(() => setCompareIds([]), []);

  const addInquiry = useCallback((modelId: string): "added" | "exists" => {
    if (!VALID_IDS.has(modelId)) return "exists";
    let status: "added" | "exists" = "exists";
    setInquiryItems((current) => {
      if (current.some((item) => item.modelId === modelId)) { notify(`该机型已在询价清单中：${modelId}`, "info"); return current; }
      status = "added";
      notify(`已加入询价清单：${modelId}`, "success");
      return [...current, { modelId, quantity: 1 }];
    });
    return status;
  }, [notify]);

  const removeInquiry = useCallback((modelId: string) => {
    setInquiryItems((current) => current.filter((item) => item.modelId !== modelId));
  }, []);

  const setQuantity = useCallback((modelId: string, quantity: unknown) => {
    setInquiryItems((current) => current.map((item) => item.modelId === modelId ? { ...item, quantity: validateQuantity(quantity) } : item));
  }, []);

  const clearInquiry = useCallback(() => setInquiryItems([]), []);

  const value = useMemo<StoreValue>(() => ({
    compareIds, inquiryItems, toast, toggleCompareItem, removeCompare, clearCompare,
    addInquiry, removeInquiry, setQuantity, clearInquiry, notify, dismissToast,
  }), [compareIds, inquiryItems, toast, toggleCompareItem, removeCompare, clearCompare, addInquiry, removeInquiry, setQuantity, clearInquiry, notify, dismissToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore 必须在 StoreProvider 内使用");
  return value;
}
