import { useCallback, useLayoutEffect, useRef, useState } from "react";
import {
  BarChart3,
  Building2,
  Clock,
  HardHat,
  MapPin,
  TableProperties,
  Wallet,
} from "lucide-react";
import type { ViewTab } from "../types/observatorio";

interface TabNavProps {
  activeTab: ViewTab;
  onSelect: (tab: ViewTab) => void;
}

const TABS: { id: ViewTab; label: string; shortLabel: string; icon: typeof BarChart3 }[] = [
  { id: "executivo", label: "Visão Executiva", shortLabel: "Executivo", icon: BarChart3 },
  { id: "eficiencia", label: "Eficiência e Prazos", shortLabel: "Prazos", icon: Clock },
  { id: "territorio", label: "Território e Mapa", shortLabel: "Mapa", icon: MapPin },
  { id: "urbanismo", label: "Urbanismo e Obras", shortLabel: "Urbanismo", icon: Building2 },
  {
    id: "processos",
    label: "Processos e Metodologia",
    shortLabel: "Processos",
    icon: TableProperties,
  },
  { id: "financeiro", label: "Financeiro", shortLabel: "Financeiro", icon: Wallet },
  { id: "profissionais", label: "Profissionais", shortLabel: "Profissionais", icon: HardHat },
];

export function TabNav({ activeTab, onSelect }: TabNavProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<ViewTab, HTMLButtonElement | null>>>({});
  const [clipInset, setClipInset] = useState<string>("inset(0px 100% 0px 0px round 10px)");

  const updateClip = useCallback(() => {
    const track = trackRef.current;
    const activeBtn = tabRefs.current[activeTab];
    if (!track || !activeBtn) return;

    const trackWidth = track.scrollWidth || track.offsetWidth;
    if (trackWidth <= 0) return;

    const left = activeBtn.offsetLeft;
    const right = Math.max(0, trackWidth - (left + activeBtn.offsetWidth));
    setClipInset(`inset(0px ${right}px 0px ${left}px round 10px)`);
  }, [activeTab]);

  useLayoutEffect(() => {
    updateClip();
    const track = trackRef.current;
    if (!track) return;

    const ro = new ResizeObserver(() => updateClip());
    ro.observe(track);
    return () => ro.disconnect();
  }, [updateClip]);

  return (
    <nav aria-label="Visões analíticas" className="w-full">
      <div className="thin-scrollbar overflow-x-auto py-1">
        <div
          ref={trackRef}
          className="relative inline-flex min-w-max items-center gap-0.5 rounded-xl bg-slate-200/65 p-1"
          role="tablist"
        >
          {/* Camada base (inativa) */}
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(tab.id)}
                className="t-pressable relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] sm:px-3.5 sm:text-[12.5px]"
              >
                <Icon className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}

          {/* Camada ativa espelhada recortada por clip-path (receita Emil Kowalski) */}
          <div
            aria-hidden="true"
            className="tabs-clip-overlay absolute inset-1 flex items-center gap-0.5 bg-[#063798] text-white"
            style={{ clipPath: clipInset }}
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <div
                  key={tab.id}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-semibold text-white sm:px-3.5 sm:text-[12.5px]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#27CCFF]" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
