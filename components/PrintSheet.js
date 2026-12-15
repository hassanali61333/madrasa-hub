"use client";
import { useLang } from "./LangProvider";

// Raseed aur result card ke liye: sirf andar ka hissa print hota hai
export default function PrintSheet({ onClose, children }) {
  const { t } = useLang();
  return (
    <div className="overlay">
      <div className="sheet">
        <div className="print-area">{children}</div>
        <div className="row no-print">
          <button className="btn" onClick={() => window.print()}>{t("print")}</button>
          <button className="btn ghost" onClick={onClose}>{t("close")}</button>
        </div>
      </div>
    </div>
  );
}
