import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { formatInt } from "../lib/format";

interface SearchableSelectProps {
  label: string;
  allLabel: string;
  placeholder: string;
  value: string;
  options: [string, number][];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (next: string) => void;
}

function normalizeQuery(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function SearchableSelect({
  label,
  allLabel,
  placeholder,
  value,
  options,
  open,
  onOpenChange,
  onChange,
}: SearchableSelectProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const baseId = useId();

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    if (!q) return options;
    return options.filter(([name]) => normalizeQuery(name).includes(q));
  }, [options, query]);

  // Índice 0 = "todos" (allLabel), índices 1..N = filtered
  const totalItems = 1 + filtered.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const onPointerDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, onOpenChange]);

  // Mantém a opção ativa visível durante navegação por setas
  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `#${CSS.escape(`${baseId}-opt-${activeIndex}`)}`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, baseId]);

  const selectedEntry = useMemo(
    () => (value === "todos" ? null : options.find(([name]) => name === value) ?? null),
    [options, value]
  );

  const handleToggle = () => {
    const next = !open;
    if (next) setQuery("");
    onOpenChange(next);
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    onOpenChange(false);
    setQuery("");
    triggerRef.current?.focus();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onOpenChange(false);
      triggerRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalItems);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(totalItems - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex === 0) {
        handleSelect("todos");
      } else {
        const picked = filtered[activeIndex - 1];
        if (picked) handleSelect(picked[0]);
      }
    }
  };

  const listboxId = `${baseId}-listbox`;
  const activeOptionId = `${baseId}-opt-${activeIndex}`;

  return (
    <div ref={wrapperRef} className="block">
      <span className="eyebrow-label text-slate-600">
        {label} ({formatInt(options.length)})
      </span>

      <div className="relative mt-1">
        <button
          ref={triggerRef}
          type="button"
          onClick={handleToggle}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listboxId : undefined}
          className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] sm:h-9 sm:text-xs ${
            value !== "todos"
              ? "border-[#075AFF]/45 bg-[#075AFF]/[0.06] text-[#063798]"
              : "border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-white"
          }`}
        >
          <span className="min-w-0 truncate">
            {value === "todos"
              ? allLabel
              : selectedEntry
                ? `${selectedEntry[0]} (${formatInt(selectedEntry[1])})`
                : value}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div className="mt-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-md">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-activedescendant={activeOptionId}
                aria-autocomplete="list"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={placeholder}
                aria-label={`Filtrar lista de ${label.toLowerCase()}`}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-8 pl-8 text-sm text-slate-800 placeholder:text-slate-500 focus:border-[#075AFF] focus:bg-white focus:outline-none sm:h-8 sm:text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpar busca da lista"
                  className="absolute top-1/2 right-1.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={label}
              className="thin-scrollbar mt-1.5 max-h-40 space-y-0.5 overflow-y-auto text-xs"
            >
              <li
                id={`${baseId}-opt-0`}
                role="option"
                aria-selected={value === "todos"}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setActiveIndex(0)}
                  onClick={() => handleSelect("todos")}
                  className={`flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left sm:min-h-0 ${
                    value === "todos"
                      ? "bg-[#063798] font-semibold text-white"
                      : activeIndex === 0
                        ? "bg-blue-50 text-[#063798]"
                        : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="truncate">{allLabel}</span>
                  {value === "todos" && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              </li>

              {filtered.length === 0 ? (
                <li className="px-2.5 py-3 text-center text-xs text-slate-600">
                  Nenhuma opção encontrada para &ldquo;{query}&rdquo;
                </li>
              ) : (
                filtered.map(([name, cnt], idx) => {
                  const optIdx = idx + 1;
                  const selected = value === name;
                  const highlighted = activeIndex === optIdx;
                  return (
                    <li
                      key={name}
                      id={`${baseId}-opt-${optIdx}`}
                      role="option"
                      aria-selected={selected}
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onMouseEnter={() => setActiveIndex(optIdx)}
                        onClick={() => handleSelect(name)}
                        className={`flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left tabular-nums sm:min-h-0 ${
                          selected
                            ? "bg-[#063798] font-semibold text-white"
                            : highlighted
                              ? "bg-blue-50 text-[#063798]"
                              : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="min-w-0 truncate">{name}</span>
                        <span
                          className={`shrink-0 text-xs ${
                            selected ? "text-blue-100" : "text-slate-600"
                          }`}
                        >
                          {formatInt(cnt)}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
