"use client";

import { cn } from "@/lib/utils";

const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Templates", value: "template" },
  { label: "Compiler", value: "compiler" },
  { label: "Compute", value: "compute" },
] as const;

interface CategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.value;
        return (
          <button
            key={cat.value}
            onClick={() => onCategoryChange(cat.value)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer",
              "border border-transparent",
              isActive
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-muted text-muted-foreground hover:text-foreground hover:border-border",
            )}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
