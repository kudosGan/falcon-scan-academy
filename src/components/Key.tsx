import "./Key.css";
import type { ReactNode } from "react";

/** The name of a button or menu on screen. */
export default function Key({ children }: { children: ReactNode }) {
  return <kbd className="key">{children}</kbd>;
}
