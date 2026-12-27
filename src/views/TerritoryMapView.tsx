import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Compass, Crosshair, Globe2, Home, Layers, MapPin } from "lucide-react";
import {
  EIXO_COLORS,
  EIXO_ORDER,
  ZONING_DESCRIPTIONS,
  type ProcessRecord,
} from "../types/observatorio";
import { computeRanking } from "../lib/analytics";
import {
  formatArea,
  formatDays,
  formatInt,
  formatIsoDateBr,
  formatPercent,
} from "../lib/format";
import { ChartCard, KpiCard } from "../components/UiPrimitives";

interface TerritoryMapViewProps {
  records: ProcessRecord[];
  activeBairro: string;
  activeZoneamento: string;
  onFilterBairro: (bairro: string) => void;
  onFilterZoneamento: (zona: string) => void;
  onSelectProcess: (proc: ProcessRecord) => void;
}

const ITAQUA_CENTER: [number, number] = [-23.4855, -46.3486];
const ITAQUA_ZOOM = 12;

function getDurationColor(days: number): string {
  if (days <= 15) return "#16A34A";
  if (days <= 45) return "#075AFF";
  if (days <= 90) return "#D97706";
  return "#DC2626";
}

export function TerritoryMapView({
  records,
  activeBairro,
  activeZoneamento,
  onFilterBairro,
  onFilterZoneamento,
  onSelectProcess,
}: TerritoryMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationRef = useRef<L.CircleMarker | null>(null);

  const [colorMode, setColorMode] = useState<"eixo" | "prazo">("eixo");
  const [baseStyle, setBaseStyle] = useState<"claro" | "satelite">("claro");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const geoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (geoTimerRef.current !== null) window.clearTimeout(geoTimerRef.current);
    };
  }, []);

  const geoRecords = useMemo(
    () => records.filter((r) => r.lat !== null && r.lng !== null),
    [records]
  );

  const topBairros = useMemo(
    () => computeRanking(records, (r) => r.bairro, 15),
    [records]
  );
  const topZonas = useMemo(
    () => computeRanking(records, (r) => r.zoneamento, 12),
    [records]
  );
  const topCidades = useMemo(
    () => computeRanking(records, (r) => r.cidadeRequerente, 10),
    [records]
  );

  const itaquaSharePct = useMemo(() => {
    const withCity = records.filter((r) => r.cidadeRequerente !== null);
    if (withCity.length === 0) return 0;
    const local = withCity.filter((r) => r.cidadeRequerente === "Itaquaquecetuba").length;
    return (local / withCity.length) * 100;
  }, [records]);

  // Inicializa o mapa Leaflet uma única vez
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: ITAQUA_CENTER,
      zoom: ITAQUA_ZOOM,
      zoomControl: false,
      preferCanvas: true,
    });

    const streetTiles = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OSM",
        maxZoom: 19,
      }
    ).addTo(map);

    baseLayerRef.current = streetTiles;
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Troca mapa base (Claro / Satélite)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
    }
    const url =
      baseStyle === "claro"
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    const attribution =
      baseStyle === "claro"
        ? "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OSM"
        : "Tiles &copy; Esri";
    baseLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 19 }).addTo(map);
    baseLayerRef.current.bringToBack();
  }, [baseStyle]);

  // Atualiza marcadores Canvas quando mudam filtros ou modo de cor
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const renderer = L.canvas({ padding: 0.4 });

    for (const r of geoRecords) {
      if (r.lat === null || r.lng === null) continue;
      const color =
        colorMode === "eixo" ? EIXO_COLORS[r.eixo] : getDurationColor(r.tempoTramite);
      const radius = r.areaConstruida && r.areaConstruida > 5000 ? 6.5 : 4.2;

      const marker = L.circleMarker([r.lat, r.lng], {
        renderer,
        radius,
        fillColor: color,
        color: "#ffffff",
        weight: 0.8,
        opacity: 0.9,
        fillOpacity: 0.82,
      });

      const popupEl = document.createElement("div");
      popupEl.style.minWidth = "220px";
      popupEl.innerHTML = `
        <div style="font-size:11px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:0.04em;">
          ${r.eixo}
        </div>
        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:2px;">
          Processo ${r.id}
        </div>
        <div style="font-size:12px;color:#334155;margin-top:2px;">
          ${r.assunto}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin-top:8px;padding-top:8px;border-top:1px solid #e2e8f0;font-size:11px;color:#475569;">
          <div><strong>Deferido:</strong> ${formatIsoDateBr(r.encerradoEm)}</div>
          <div><strong>Trâmite:</strong> ${formatDays(r.tempoTramite)}</div>
          <div><strong>Bairro:</strong> ${r.bairro ?? "—"}</div>
          <div><strong>Zona:</strong> ${r.zoneamento ?? "—"}</div>
          ${
            r.areaConstruida
              ? `<div style="grid-column:span 2;"><strong>Área construída:</strong> ${formatArea(r.areaConstruida)}</div>`
              : ""
          }
        </div>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Abrir raio-x completo →";
      btn.style.cssText =
        "margin-top:10px;width:100%;padding:6px 10px;border-radius:8px;border:none;background:#075AFF;color:#fff;font-size:11px;font-weight:600;cursor:pointer;";
      btn.onclick = () => onSelectProcess(r);
      popupEl.appendChild(btn);

      marker.bindPopup(popupEl);
      marker.addTo(layer);
    }
  }, [geoRecords, colorMode, onSelectProcess]);

  const handleResetView = () => {
    mapRef.current?.setView(ITAQUA_CENTER, ITAQUA_ZOOM);
  };

  // Regra oficial GEOITAQUA: Meu Local sempre centraliza com zoom 16
  const handleMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage("Geolocalização não suportada neste navegador.");
      return;
    }
    setGeoMessage("Obtendo localização...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latlng: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        const map = mapRef.current;
        if (map) {
          map.setView(latlng, 16);
          if (userLocationRef.current) {
            map.removeLayer(userLocationRef.current);
          }
          userLocationRef.current = L.circleMarker(latlng, {
            radius: 7,
            color: "#ffffff",
            weight: 2,
            fillColor: "#075AFF",
            fillOpacity: 1,
          })
            .bindPopup("Sua localização atual")
            .addTo(map);
        }
        setGeoMessage(null);
      },
      () => {
        setGeoMessage("Permissão de localização recusada ou indisponível.");
        if (geoTimerRef.current !== null) window.clearTimeout(geoTimerRef.current);
        geoTimerRef.current = window.setTimeout(() => setGeoMessage(null), 4000);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const maxBairro = topBairros[0]?.count ?? 1;
  const maxZona = topZonas[0]?.count ?? 1;

  return (
    <div className="space-y-5">
      {/* KPIs Territoriais */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          featured
          label="Processos Georreferenciados"
          value={formatInt(geoRecords.length)}
          badge={
            records.length > 0
              ? formatPercent((geoRecords.length / records.length) * 100)
              : "0%"
          }
          badgeTone="blue"
          subtext="Pontos validados dentro dos limites de Itaquaquecetuba"
          icon={<MapPin className="h-4 w-4" />}
          accentColor="#075AFF"
        />
        <KpiCard
          label="Bairro Líder no Recorte"
          value={topBairros[0]?.name ?? "—"}
          badge={topBairros[0] ? `${formatInt(topBairros[0].count)} proc.` : undefined}
          badgeTone="green"
          subtext={
            topBairros[0]
              ? `${formatPercent(topBairros[0].pct)} dos processos com bairro identificado`
              : "Sem bairro informado"
          }
          icon={<Compass className="h-4 w-4" />}
          accentColor="#0D9488"
        />
        <KpiCard
          label="Zona Predominante"
          value={topZonas[0]?.name ?? "—"}
          badge={topZonas[0] ? formatPercent(topZonas[0].pct) : undefined}
          badgeTone="slate"
          subtext={
            (topZonas[0] && ZONING_DESCRIPTIONS[topZonas[0].name]) ||
            "Zoneamento integrado ao cadastro imobiliário"
          }
          icon={<Layers className="h-4 w-4" />}
          accentColor="#063798"
        />
        <KpiCard
          label="Requerentes Locais"
          value={formatPercent(itaquaSharePct)}
          badge="Itaquaquecetuba"
          badgeTone="amber"
          subtext={`${formatPercent(100 - itaquaSharePct)} originados em outros municípios (SP, Arujá, Guarulhos...)`}
          icon={<Globe2 className="h-4 w-4" />}
          accentColor="#D97706"
        />
      </div>

      {/* Mapa Interativo Padrão GEOITAQUA */}
      <ChartCard
        title="Mapa de Processos Deferidos em Itaquaquecetuba"
        subtitle={`Exibindo ${formatInt(geoRecords.length)} pontos georreferenciados — clique em qualquer ponto para abrir o resumo`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              <button
                type="button"
                aria-pressed={colorMode === "eixo"}
                onClick={() => setColorMode("eixo")}
                className={`t-pressable min-h-10 cursor-pointer rounded-md px-2.5 py-1 sm:min-h-0 ${
                  colorMode === "eixo"
                    ? "bg-[#063798] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Por Eixo
              </button>
              <button
                type="button"
                aria-pressed={colorMode === "prazo"}
                onClick={() => setColorMode("prazo")}
                className={`t-pressable min-h-10 cursor-pointer rounded-md px-2.5 py-1 sm:min-h-0 ${
                  colorMode === "prazo"
                    ? "bg-[#063798] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Por Prazo
              </button>
            </div>
          </div>
        }
        footer="Controles estilizados no padrão oficial GEOITAQUA (#5c5c5c). Pontos maiores representam grandes empreendimentos (> 5.000 m²)."
      >
        <div className="relative h-[430px] w-full overflow-hidden rounded-xl border border-slate-200 sm:h-[490px]">
          <div ref={mapContainerRef} className="h-full w-full z-0" />

          {/* Controles GEOITAQUA (topleft) */}
          <div className="absolute top-3 left-3 z-[400] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleResetView}
              className="geoitaqua-map-control-btn"
              title="Centralizar em Itaquaquecetuba"
              aria-label="Centralizar em Itaquaquecetuba"
            >
              <Home className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleMyLocation}
              className="geoitaqua-map-control-btn"
              title="Meu Local (Zoom 16)"
              aria-label="Centralizar na minha localização"
            >
              <Crosshair className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setBaseStyle((s) => (s === "claro" ? "satelite" : "claro"))
              }
              className="geoitaqua-map-control-btn"
              title={
                baseStyle === "claro"
                  ? "Alternar para Imagem de Satélite"
                  : "Alternar para Mapa Claro"
              }
              aria-label="Alternar camada base do mapa"
            >
              <Layers className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              className="geoitaqua-map-control-btn font-bold text-base"
              title="Aproximar zoom"
              aria-label="Aproximar zoom"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              className="geoitaqua-map-control-btn font-bold text-base"
              title="Afastar zoom"
              aria-label="Afastar zoom"
            >
              −
            </button>
          </div>

          {geoMessage && (
            <div
              role="status"
              aria-live="polite"
              className="absolute top-3 left-14 z-[400] rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-white shadow-md"
            >
              {geoMessage}
            </div>
          )}

          {/* Legenda flutuante apenas em sm+ para não obstruir o mapa nem a atribuição no mobile */}
          <div className="absolute right-3 bottom-7 z-[400] hidden max-w-[235px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-md backdrop-blur-sm sm:block">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {colorMode === "eixo" ? "Eixo Temático" : "Duração do Trâmite"}
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
              {colorMode === "eixo" ? (
                EIXO_ORDER.map((e) => (
                  <li key={e} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: EIXO_COLORS[e] }}
                    />
                    <span className="truncate">{e}</span>
                  </li>
                ))
              ) : (
                <>
                  <li className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Até 15 dias
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#075AFF]" /> 16 a 45 dias
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> 46 a 90 dias
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Acima de 90 dias
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Legenda mobile acoplada abaixo do mapa (sem cobrir canvas ou atribuição Leaflet) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs text-slate-700 sm:hidden">
          <span className="font-bold text-slate-800">
            {colorMode === "eixo" ? "Eixos:" : "Trâmite:"}
          </span>
          {colorMode === "eixo" ? (
            EIXO_ORDER.map((e) => (
              <span key={e} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: EIXO_COLORS[e] }}
                />
                <span>{e}</span>
              </span>
            ))
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> ≤15d
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#075AFF]" /> 16–45d
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> 46–90d
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> &gt;90d
              </span>
            </>
          )}
        </div>
      </ChartCard>

      {/* Rankings Territoriais: Bairros, Zoneamento e Origem dos Requerentes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-5"
          title="Top 15 Bairros com Mais Deferimentos"
          subtitle="Bairros padronizados a partir do cadastro municipal — clique para filtrar"
        >
          <div className="space-y-2">
            {topBairros.map((item, idx) => {
              const isSelected = activeBairro === item.name;
              return (
              <button
                key={item.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onFilterBairro(item.name)}
                className={`t-interactive-surface group flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                  isSelected
                    ? "border-[#075AFF] bg-[#075AFF]/[0.08] ring-1 ring-[#075AFF]/20"
                    : "border-transparent hover:bg-blue-50/50"
                }`}
              >
                <span className="w-5 shrink-0 text-right text-xs font-bold text-slate-600 tabular-nums">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-800 group-hover:text-[#063798]">
                      {item.name}
                    </span>
                    <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                      {formatInt(item.count)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#075AFF]"
                      style={{ width: `${Math.max((item.count / maxBairro) * 100, 3)}%` }}
                    />
                  </div>
                </div>
              </button>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Distribuição por Zoneamento"
          subtitle="Zonas integradas ao cadastro imobiliário — clique para filtrar"
        >
          <div className="space-y-2.5">
            {topZonas.map((z) => {
              const isSelected = activeZoneamento === z.name;
              return (
              <button
                key={z.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onFilterZoneamento(z.name)}
                className={`t-interactive-surface group block w-full cursor-pointer rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                  isSelected
                    ? "border-teal-600 bg-teal-50/75 ring-1 ring-teal-600/25"
                    : "border-slate-100 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 group-hover:text-teal-800">
                    {z.name}
                  </span>
                  <span className="tabular-nums text-slate-700">
                    <strong>{formatInt(z.count)}</strong> ({formatPercent(z.pct)})
                  </span>
                </div>
                {ZONING_DESCRIPTIONS[z.name] && (
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {ZONING_DESCRIPTIONS[z.name]}
                  </p>
                )}
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-[#0D9488]"
                    style={{ width: `${Math.max((z.count / maxZona) * 100, 3)}%` }}
                  />
                </div>
              </button>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-3"
          title="Origem dos Requerentes"
          subtitle="Município de cadastro do solicitante no Aprova Digital"
          footer="Reflete a atratividade regional de Itaquaquecetuba na RMSP e Alto Tietê."
        >
          <div className="space-y-2.5">
            {topCidades.map((c, idx) => (
              <div
                key={c.name}
                className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="truncate font-medium text-slate-800">{c.name}</span>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <span className="font-bold text-slate-900">{formatInt(c.count)}</span>
                  <span className="ml-1 text-xs text-slate-600">
                    ({formatPercent(c.pct)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
