import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { toast } from 'sonner';
import { Crosshair, LocateFixed, MapPinned, RefreshCw, Route, Trophy, Target } from 'lucide-react';
import { adminClient, describeError, errorText } from './api';
import { czk, num, pct } from './format';
import { Empty, ErrorState, KpiTile, Panel, Segmented, Skeleton } from './ui';

/**
 * Mapa: odkud jsou zákazníci a kde jsme pracovali.
 *
 * Barvy vrstev jsou ověřené pro barvoslepé (všechny páry) a vrstvy se liší
 * i tvarem: realizace = plný kruh, poptávky = kroužek, klienti = malá tečka.
 */
const LAYERS = {
  job: { label: 'Realizace', color: '#1baf7a', fill: 1, radius: 8 },
  lead: { label: 'Poptávky', color: '#eb6834', fill: 0, radius: 8 },
  client: { label: 'Klienti', color: '#2a78d6', fill: 1, radius: 5 },
  cancelled: { label: 'Zrušené', color: '#8a8f98', fill: 0, radius: 6 },
};

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SORTS = [
  { value: 'leads', label: 'Poptávky' },
  { value: 'revenue', label: 'Tržby' },
  { value: 'km', label: 'Vzdálenost' },
];

export default function MapView({ token, handle401 }) {
  const api = useMemo(() => adminClient(token), [token]);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [layers, setLayers] = useState({ job: true, lead: true, client: false, cancelled: false });
  const [mode, setMode] = useState('points');
  const [sort, setSort] = useState('leads');
  const [filling, setFilling] = useState(null);
  const [placing, setPlacing] = useState(null); // {type, id, name} – čeká na klik do mapy
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const fittedRef = useRef(false);
  const placingRef = useRef(null);
  placingRef.current = placing;

  const load = useCallback(() => {
    setError(false);
    return api.get('/admin/map')
      .then((r) => setData(r.data))
      .catch((err) => { if (!handle401(err)) setError(describeError(err)); });
  }, [api, handle401]);
  useEffect(() => { load(); }, [load]);

  // Mapa se naplní sama z historie objednávek: když něco nemá polohu,
  // dohledávání se spustí automaticky (jednou za otevření mapy)
  const autoFillRef = useRef(false);
  useEffect(() => {
    if (!data || autoFillRef.current || !data.missing) return;
    autoFillRef.current = true;
    fillMissing({ silent: true });
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Inicializace mapy (jednou)
  useEffect(() => {
    if (!data || mapRef.current || !mapEl.current) return;
    const map = L.map(mapEl.current, { zoomControl: true, attributionControl: true })
      .setView([data.home.lat, data.home.lng], 9);
    L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_ATTR }).addTo(map);
    L.circle([data.home.lat, data.home.lng], {
      radius: data.radius_km * 1000, color: '#1B4332', weight: 1, opacity: 0.5, fillOpacity: 0.03, dashArray: '4 6',
      interactive: false,
    }).addTo(map);
    L.circleMarker([data.home.lat, data.home.lng], { radius: 6, color: '#fff', weight: 2, fillColor: '#1B4332', fillOpacity: 1 })
      .bindTooltip('SeknuTo.cz – Dvůr Králové', { direction: 'top' }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    map.on('click', async (e) => {
      const p = placingRef.current;
      if (!p) return;
      try {
        await api.patch(`/admin/geo/${p.type}/${p.id}`, { lat: e.latlng.lat, lng: e.latlng.lng });
        toast.success(`Poloha uložena: ${p.name}`);
        setPlacing(null);
        load();
      } catch (err) { if (!handle401(err)) toast.error(errorText(err)); }
    });
    mapRef.current = map;
    return undefined;
  }, [data, api, handle401, load]);

  useEffect(() => () => { mapRef.current?.remove(); mapRef.current = null; }, []);

  // Vykreslení bodů / bublin podle vrstev
  useEffect(() => {
    const group = layerRef.current;
    if (!group || !data) return;
    group.clearLayers();
    if (mode === 'cities') {
      const max = Math.max(1, ...data.cities.map((c) => c.leads));
      data.cities.forEach((c) => {
        L.circleMarker([c.lat, c.lng], {
          radius: 6 + 22 * Math.sqrt(c.leads / max), color: '#fff', weight: 2,
          fillColor: '#1baf7a', fillOpacity: 0.75,
        }).bindTooltip(`<b>${esc(c.city)}</b><br>${c.leads} poptávek · ${c.jobs} realizací<br>${esc(czk(c.revenue))} · ${esc(num(c.km, 1))} km`,
          { direction: 'top' }).addTo(group);
      });
      return;
    }
    data.points.filter((p) => layers[p.kind]).forEach((p) => {
      const st = LAYERS[p.kind];
      const m = L.circleMarker([p.lat, p.lng], {
        radius: st.radius, color: st.fill ? '#fff' : st.color, weight: 2,
        fillColor: st.fill ? st.color : '#fff', fillOpacity: 1,
      });
      const lines = [
        `<b>${esc(p.name || '(bez jména)')}</b>`,
        `<span style="color:#6b7280">${p.type === 'gallery' ? 'Realizace z galerie' : esc(st.label)}${p.service_label ? ` · ${esc(p.service_label)}` : ''}</span>`,
        esc(p.address),
        p.revenue ? `<b>${esc(czk(p.revenue))}</b>` : '',
        `${esc(num(p.km, 1))} km od Dvora Králové${p.source === 'manual' ? ' · poloha ručně' : ''}${p.approx ? ' · <i>poloha jen podle obce</i>' : ''}`,
        `<button data-move="${esc(p.type)}|${esc(p.id)}" style="margin-top:6px;color:#1B4332;font-weight:600;text-decoration:underline">Upravit polohu</button>`,
      ].filter(Boolean);
      m.bindPopup(lines.join('<br>'));
      m.on('popupopen', (ev) => {
        const btn = ev.popup.getElement()?.querySelector('[data-move]');
        btn?.addEventListener('click', () => {
          const [type, id] = btn.getAttribute('data-move').split('|');
          setPlacing({ type, id, name: p.name || p.address });
          mapRef.current?.closePopup();
        });
      });
      m.addTo(group);
    });
    // Poprvé přiblížit na všechny zakázky (na mobilu by jinak část chyběla)
    if (!fittedRef.current && data.points.length) {
      fittedRef.current = true;
      const pts = data.points.filter((p) => layers[p.kind]);
      if (pts.length > 1) mapRef.current?.fitBounds(L.latLngBounds(pts.map((p) => [p.lat, p.lng])).pad(0.2), { maxZoom: 12 });
    }
  }, [data, layers, mode]);

  const fitAll = () => {
    const pts = (data?.points || []).filter((p) => layers[p.kind]);
    if (!mapRef.current || !pts.length) return;
    mapRef.current.fitBounds(L.latLngBounds(pts.map((p) => [p.lat, p.lng])).pad(0.15));
  };

  const fillMissing = async ({ silent = false } = {}) => {
    setFilling({ done: 0, failed: 0, remaining: data?.missing || 0 });
    let total = { done: 0, failed: 0, approx: 0 };
    try {
      for (let i = 0; i < 40; i += 1) {
        const r = await api.post('/admin/geo/refresh', {}, { timeout: 60000 });
        total = { done: total.done + r.data.done, failed: total.failed + r.data.failed, approx: total.approx + (r.data.approx || 0) };
        // Průběžně překreslit mapu, ať body přibývají před očima
        if (r.data.done) load();
        setFilling({ ...total, remaining: r.data.remaining });
        if (!r.data.remaining || (r.data.done + r.data.failed === 0)) break;
      }
      toast.success(`Na mapě přibylo ${total.done} míst${total.approx ? ` (${total.approx} jen podle obce)` : ''}${total.failed ? `, ${total.failed} adres se nenašlo` : ''}.`);
    } catch (err) {
      if (!handle401(err) && !silent) toast.error(errorText(err, 'Doplnění polohy se přerušilo – zkuste to znovu.'));
    } finally {
      setFilling(null);
      load();
    }
  };

  if (error) {
    return <Panel><ErrorState error={error} onRetry={load} testId="map-error" /></Panel>;
  }

  const s = data?.summary;
  const cities = [...(data?.cities || [])].sort((a, b) => (sort === 'km' ? b.km - a.km : b[sort] - a[sort]));
  const counts = (data?.points || []).reduce((acc, p) => ({ ...acc, [p.kind]: (acc[p.kind] || 0) + 1 }), {});

  return (
    <div className="space-y-4 md:space-y-5" data-testid="map-view">
      {/* Souhrn */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {!s ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[96px]" />) : (
          <>
            <KpiTile label="Obcí se zakázkou" value={num(s.cities)} icon={MapPinned} hint={`${num(s.jobs)} realizací na mapě`} />
            <KpiTile label="Nejvíc tržeb" value={s.top_revenue_city || '–'} compact icon={Trophy} hint="obec s nejvyššími tržbami" />
            <KpiTile label="Průměrná vzdálenost" value={s.avg_km ? `${num(s.avg_km, 1)} km` : '–'} icon={Route}
              hint={s.within_10km_pct !== null ? `${pct(s.within_10km_pct)} realizací do 10 km` : undefined} />
            <KpiTile label="Nejdál" value={s.farthest_job ? `${num(s.farthest_job.km, 0)} km` : '–'} icon={Target}
              hint={s.farthest_job ? s.farthest_job.city : undefined} />
          </>
        )}
      </div>

      <Panel bodyClass="p-0" className="overflow-hidden">
        <div className="flex items-center gap-2 flex-wrap px-3 sm:px-4 py-3 border-b border-gray-100">
          <Segmented options={[{ value: 'points', label: 'Body' }, { value: 'cities', label: 'Obce' }]} value={mode} onChange={setMode} testIdPrefix="map-mode" />
          {mode === 'points' && Object.entries(LAYERS).map(([k, st]) => (
            <button key={k} type="button" onClick={() => setLayers((l) => ({ ...l, [k]: !l[k] }))} data-testid={`map-layer-${k}`}
              aria-pressed={layers[k]}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${layers[k] ? 'border-gray-300 bg-white text-gray-800' : 'border-gray-200 text-gray-400'}`}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: st.fill ? st.color : '#fff', border: `2px solid ${st.color}`, opacity: layers[k] ? 1 : 0.4 }} />
              {st.label} <span className="tabular-nums text-gray-500">{counts[k] || 0}</span>
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={fitAll} className="p-2 rounded-full hover:bg-gray-100 text-gray-600" aria-label="Zobrazit vše" title="Zobrazit vše">
              <LocateFixed className="w-4 h-4" />
            </button>
          </div>
        </div>

        {placing && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-sm text-amber-900 flex items-center gap-2" data-testid="map-placing">
            <Crosshair className="w-4 h-4 shrink-0" />
            <span className="flex-1">Klepněte do mapy na správné místo pro <b>{placing.name}</b>.</span>
            <button type="button" onClick={() => setPlacing(null)} className="text-xs font-semibold underline">Zrušit</button>
          </div>
        )}

        <div className="relative">
          <div ref={mapEl} className="h-[58vh] min-h-[320px] md:h-[520px] w-full z-0" aria-label="Mapa zákazníků" />
          {!data && <div className="absolute inset-0 flex items-center justify-center bg-gray-50"><RefreshCw className="w-6 h-6 animate-spin text-[#2E8B3E]" /></div>}
        </div>

        {data && data.approx > 0 && !filling && (
          <p className="px-4 py-2 border-t border-gray-100 text-xs text-gray-500" data-testid="map-approx">
            {data.approx} {data.approx === 1 ? 'místo má' : data.approx < 5 ? 'místa mají' : 'míst má'} polohu jen podle obce
            (přesná adresa se nenašla). Přesné místo nastavíte klepnutím na bod → Upravit polohu.
          </p>
        )}
        {data && (data.missing > 0 || filling) && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-3 flex-wrap text-sm">
            <span className="text-gray-600 flex-1 min-w-[12rem]">
              {filling
                ? `Doplňuji mapu z historie objednávek… hotovo ${filling.done}, zbývá ${filling.remaining}`
                : `${data.missing} adres zatím nemá polohu na mapě.`}
            </span>
            <button type="button" onClick={() => fillMissing()} disabled={!!filling} data-testid="map-fill"
              className="h-9 px-4 rounded-full bg-[#1B4332] text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2">
              {filling && <RefreshCw className="w-4 h-4 animate-spin" />} Doplnit polohy
            </button>
          </div>
        )}
      </Panel>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title="Podle obcí" subtitle="Podíl na poptávkách a tržbách, úspěšnost a vzdálenost od Dvora Králové"
          action={<Segmented options={SORTS} value={sort} onChange={setSort} testIdPrefix="city-sort" />} bodyClass="p-0 sm:p-0">
          {!data ? <Skeleton className="h-48 m-4" /> : cities.length === 0 ? (
            <Empty icon={MapPinned} title="Zatím žádné obce" text="Klikněte na Doplnit polohy – adresy zakázek se najdou na mapě." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="city-table">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                    <th className="font-medium px-4 py-2">Obec</th>
                    <th className="font-medium px-2 py-2 text-right">Poptávky</th>
                    <th className="font-medium px-2 py-2 text-right hidden sm:table-cell">Realizace</th>
                    <th className="font-medium px-2 py-2 text-right">Tržby</th>
                    <th className="font-medium px-2 py-2 text-right hidden sm:table-cell">Úspěšnost</th>
                    <th className="font-medium px-4 py-2 text-right">km</th>
                  </tr>
                </thead>
                <tbody>
                  {cities.map((c) => (
                    <tr key={c.city} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-2">
                        <p className="font-medium text-gray-900">{c.city}</p>
                        <div className="mt-1 h-1 rounded-full bg-gray-100 w-full max-w-[10rem]">
                          <div className="h-full rounded-full bg-[#1baf7a]" style={{ width: `${Math.max(3, c.share_leads)}%` }} />
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 whitespace-nowrap">{pct(c.share_leads)} poptávek<span className="hidden sm:inline"> · {pct(c.share_revenue)} tržeb</span></p>
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums">{c.leads}</td>
                      <td className="px-2 py-2 text-right tabular-nums hidden sm:table-cell">{c.jobs}</td>
                      <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">{czk(c.revenue)}</td>
                      <td className="px-2 py-2 text-right tabular-nums hidden sm:table-cell">{pct(c.win_rate)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{num(c.km, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Adresy bez polohy" subtitle="Geokodér je nenašel – umístěte je ručně">
          {!data ? <Skeleton className="h-32" /> : data.failed.length === 0 ? (
            <Empty title="Vše je na mapě" text={s?.outside_radius ? `${s.outside_radius} zakázek je dál než ${data.radius_km} km.` : undefined} />
          ) : (
            <ul className="divide-y divide-gray-100 -mx-1">
              {data.failed.map((f) => (
                <li key={`${f.type}-${f.id}`} className="flex items-center gap-2 px-1 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{f.name || '(bez jména)'}</p>
                    <p className="text-xs text-gray-500 truncate">{f.address}</p>
                  </div>
                  <button type="button" onClick={() => { setPlacing({ type: f.type, id: f.id, name: f.name || f.address }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="text-xs font-semibold text-[#1B4332] px-2.5 py-1.5 rounded-full border border-gray-200 whitespace-nowrap">Umístit</button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-gray-400 mt-3">
            Polohu hledá {data?.provider === 'mapycz' ? 'Mapy.cz' : 'OpenStreetMap (Nominatim)'} – posílá se jen text adresy, nikdy jméno ani kontakt.
          </p>
        </Panel>
      </div>
    </div>
  );
}
