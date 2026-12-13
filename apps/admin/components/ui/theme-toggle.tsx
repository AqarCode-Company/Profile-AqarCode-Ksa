"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { buttonClass } from "./button";

/** The site's switch, on the dashboard's header. Dark is the default. */
export function ThemeToggle() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("aq-admin-theme", next ? "dark" : "light");
    } catch {
      /* storage can be blocked; the switch still works for this page */
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "الوضع الفاتح" : "الوضع الغامق"}
      title={dark ? "الوضع الفاتح" : "الوضع الغامق"}
      className={buttonClass("outline", "icon")}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
