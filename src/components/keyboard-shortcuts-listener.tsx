"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";

export function KeyboardShortcutsListener() {
  const {
    isShortcutsModalOpen,
    setShortcutsModalOpen,
    isJoinInviteModalOpen,
    setJoinInviteModalOpen,
    activeThreadId,
    setActiveThreadId,
    setActiveView,
    activeView,
    setUserSettingsOpen,
  } = useAppStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement;
      const isTyping =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable);

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      // 1. ESCAPE: handles closing modals, unfocusing inputs, closing thread
      if (e.key === "Escape") {
        if (isShortcutsModalOpen) {
          e.preventDefault();
          setShortcutsModalOpen(false);
          return;
        }
        if (isJoinInviteModalOpen) {
          e.preventDefault();
          setJoinInviteModalOpen(false);
          return;
        }
        if (isTyping) {
          (activeEl as HTMLElement).blur();
          return;
        }
        if (activeThreadId) {
          e.preventDefault();
          setActiveThreadId(null);
          return;
        }
        return;
      }

      // 2. CMD/CTRL + K: Focus global search
      if (cmdOrCtrl && (e.key.toLowerCase() === "k")) {
        e.preventDefault();
        const searchInput = document.getElementById("global-search-input") as HTMLInputElement | null;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      // 3. CMD/CTRL + B: Bookmarks
      if (cmdOrCtrl && !e.shiftKey && (e.key.toLowerCase() === "b")) {
        e.preventDefault();
        setActiveView(activeView === "bookmarks" ? "chat" : "bookmarks");
        return;
      }

      // 4. CMD/CTRL + COMMA: Settings
      if (cmdOrCtrl && e.key === ",") {
        e.preventDefault();
        setUserSettingsOpen(true);
        return;
      }

      // 5. NAVIGATION WITH CMD/CTRL + SHIFT:
      if (cmdOrCtrl && e.shiftKey) {
        const key = e.key.toUpperCase();
        if (key === "D") {
          e.preventDefault();
          setActiveView("rooms");
          return;
        }
        if (key === "P") {
          e.preventDefault();
          setActiveView("projects");
          return;
        }
        if (key === "C") {
          e.preventDefault();
          setActiveView("courses");
          return;
        }
        if (key === "V") {
          e.preventDefault();
          setActiveView("voice");
          return;
        }
        if (key === "H") {
          e.preventDefault();
          setActiveView("chat");
          return;
        }
      }

      // From here on, shortcuts only apply when NOT already typing inside an input/textarea
      if (isTyping) {
        return;
      }

      // 6. QUESTION MARK (?): Open shortcuts cheat sheet
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShortcutsModalOpen(true);
        return;
      }

      // 7. TAB or SLASH (/): Select the messaging bubble to type
      if (e.key === "Tab" || e.key === "/") {
        e.preventDefault();

        // Priority order for selecting messaging bubble:
        // 1. Thread reply input (if thread open)
        // 2. Discussion room message input
        // 3. Channel chat message input
        // 4. DM message input
        const targetInput =
          (document.getElementById("thread-message-input") as HTMLInputElement | null) ||
          (document.getElementById("room-message-input") as HTMLInputElement | null) ||
          (document.getElementById("chat-message-input") as HTMLInputElement | null) ||
          (document.getElementById("dm-message-input") as HTMLInputElement | null);

        if (targetInput) {
          targetInput.focus();
          const len = targetInput.value.length;
          targetInput.setSelectionRange(len, len);

          // Add a momentary pulse glow on the messaging bubble container
          const container = targetInput.closest("form") || targetInput.parentElement;
          if (container) {
            container.classList.add("ring-2", "ring-emerald-500", "shadow-[0_0_15px_rgba(16,185,129,0.3)]");
            setTimeout(() => {
              container.classList.remove("ring-2", "ring-emerald-500", "shadow-[0_0_15px_rgba(16,185,129,0.3)]");
            }, 600);
          }
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isShortcutsModalOpen,
    setShortcutsModalOpen,
    isJoinInviteModalOpen,
    setJoinInviteModalOpen,
    activeThreadId,
    setActiveThreadId,
    activeView,
    setActiveView,
    setUserSettingsOpen,
  ]);

  return null;
}
