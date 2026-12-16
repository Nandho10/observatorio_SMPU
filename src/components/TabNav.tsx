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
  return (
    <nav
      aria-label="Visões analíticas"
      className="border-b border-slate-200 bg-white"
    >
      <div className="thin-scrollbar mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 sm:px-6" role="tablist">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(tab.id)}
              className={`t-tab-button relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-semibold sm:px-4 sm:text-[13px] ${
                isActive
                  ? "border-[#075AFF] text-[#063798]"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? "text-[#075AFF]" : "text-slate-400"}`}
              />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
