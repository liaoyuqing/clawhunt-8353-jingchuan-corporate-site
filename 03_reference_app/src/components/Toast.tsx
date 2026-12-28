import { useStore } from "../state/StoreContext";
import { IconClose } from "./Icons";

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;
  const isError = toast.kind === "error";
  return (
    <div className={"toast" + (isError ? " toast-error" : toast.kind === "success" ? " toast-success" : "")} role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"} data-testid="toast">
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-close" aria-label="关闭提示" onClick={dismissToast}><IconClose size={16} /></button>
    </div>
  );
}
