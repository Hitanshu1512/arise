"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { enumToLabel } from "@/lib/format";
import { CATEGORY_OPTIONS, MUSCLE_GROUP_OPTIONS, EQUIPMENT_OPTIONS, DIFFICULTY_OPTIONS } from "./filter-options";

const SELECT_CLASSES =
  "rounded-button border border-void-700 bg-void-900 px-3 py-2 font-body text-body-sm text-mist-100 focus:border-ion-500 focus:outline-none";

/**
 * Filters live in the URL (searchParams), not local component state — the
 * exercises page (a server component) reads them directly and re-queries
 * the database. This keeps filtering, back/forward nav, and shareable/
 * bookmarkable filtered URLs all "for free," with no client-side data
 * fetching or duplicate filter logic.
 */
export function ExerciseFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  // Debounce free-text search so we're not re-querying on every keystroke.
  useEffect(() => {
    // Skip when the URL already matches — otherwise every page load (and
    // "Clear filters") pushed a duplicate history entry, so Back appeared
    // to do nothing.
    if (searchInput === (searchParams.get("search") ?? "")) return;
    debounceRef.current = setTimeout(() => {
      updateParam("search", searchInput);
    }, 400);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const hasActiveFilters =
    searchParams.get("category") ||
    searchParams.get("muscleGroup") ||
    searchParams.get("equipment") ||
    searchParams.get("difficulty") ||
    searchParams.get("search");

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        placeholder="Search exercises..."
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        className={`${SELECT_CLASSES} w-full`}
      />
      <div className="flex flex-wrap gap-2">
        <select
          className={SELECT_CLASSES}
          value={searchParams.get("category") ?? ""}
          onChange={(e) => updateParam("category", e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {enumToLabel(opt)}
            </option>
          ))}
        </select>

        <select
          className={SELECT_CLASSES}
          value={searchParams.get("muscleGroup") ?? ""}
          onChange={(e) => updateParam("muscleGroup", e.target.value)}
        >
          <option value="">All Muscle Groups</option>
          {MUSCLE_GROUP_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {enumToLabel(opt)}
            </option>
          ))}
        </select>

        <select
          className={SELECT_CLASSES}
          value={searchParams.get("equipment") ?? ""}
          onChange={(e) => updateParam("equipment", e.target.value)}
        >
          <option value="">All Equipment</option>
          {EQUIPMENT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {enumToLabel(opt)}
            </option>
          ))}
        </select>

        <select
          className={SELECT_CLASSES}
          value={searchParams.get("difficulty") ?? ""}
          onChange={(e) => updateParam("difficulty", e.target.value)}
        >
          <option value="">Any Difficulty</option>
          {DIFFICULTY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              Difficulty {opt}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            onClick={() => {
              setSearchInput("");
              router.push(pathname);
            }}
            className="rounded-button px-3 py-2 font-body text-body-sm text-mist-400 hover:text-mist-100"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
