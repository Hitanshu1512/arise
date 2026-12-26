"use client";

import { useState, useEffect, useRef } from "react";
import { enumToLabel } from "@/lib/format";

interface ExerciseOption {
  id: string;
  name: string;
  category: string;
  primaryMuscleGroup: string;
  equipment: string;
}

interface ExercisePickerProps {
  onAdd: (exercise: ExerciseOption) => void;
  onClose: () => void;
  excludeIds: string[];
}

// Self-contained search (own fetch + local state) rather than reusing
// ExerciseFilterBar, which drives the /exercises page's URL — not
// appropriate inside a modal that shouldn't change the page route.
export function ExercisePicker({ onAdd, onClose, excludeIds }: ExercisePickerProps) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<ExerciseOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setIsLoading(true);
    debounceRef.current = setTimeout(async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`/api/exercises?${params.toString()}`);
      const data = await res.json();
      setResults(data);
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [search]);

  const visibleResults = results.filter((ex) => !excludeIds.includes(ex.id));

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-void-950/85 md:items-center">
      <div className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-t-card border border-void-700 bg-void-900 p-4 md:rounded-card md:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-display-md text-mist-100">Add Exercise</h2>
          <button onClick={onClose} className="font-body text-body-sm text-mist-400 hover:text-mist-100">
            Close
          </button>
        </div>
        <input
          autoFocus
          type="text"
          placeholder="Search exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3 rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
        />
        <div className="flex-1 overflow-y-auto">
          {isLoading && <p className="py-4 text-center font-body text-body-sm text-mist-400">Searching...</p>}
          {!isLoading && visibleResults.length === 0 && (
            <p className="py-4 text-center font-body text-body-sm text-mist-400">No exercises found.</p>
          )}
          <ul className="flex flex-col gap-2">
            {visibleResults.map((ex) => (
              <li key={ex.id}>
                <button
                  onClick={() => onAdd(ex)}
                  className="flex w-full items-center justify-between rounded-button border border-void-700 px-3 py-3 text-left hover:border-ion-500/40"
                >
                  <div>
                    <p className="font-body text-body-md text-mist-100">{ex.name}</p>
                    <p className="font-body text-caption text-mist-400">
                      {enumToLabel(ex.primaryMuscleGroup)} · {enumToLabel(ex.equipment)}
                    </p>
                  </div>
                  <span className="font-body text-body-sm text-gold-500">+ Add</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
