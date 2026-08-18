import { onMount, onCleanup, createSignal } from "solid-js";

export type MapPinValue = { lat: number; lng: number };

export function MapPin(props: { value: MapPinValue; radiusM: number; onChange: (v: MapPinValue) => void }) {
  let el!: HTMLDivElement;
  let map: any;
  let marker: any;
  let circle: any;
  const [failed, setFailed] = createSignal(false);

  onMount(async () => {
    try {
      const L = await import("leaflet");
      // minimal leaflet css via CDN is loaded dynamically if not present
      if (!document.querySelector('link[data-leaflet]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.setAttribute("data-leaflet", "1");
        document.head.appendChild(link);
      }
      map = L.map(el, { zoomControl: true }).setView([props.value.lat, props.value.lng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OSM",
        maxZoom: 19,
      }).addTo(map);
      marker = L.marker([props.value.lat, props.value.lng], { draggable: true }).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        props.onChange({ lat: p.lat, lng: p.lng });
        if (circle) circle.setLatLng([p.lat, p.lng]);
      });
      circle = L.circle([props.value.lat, props.value.lng], { radius: props.radiusM, color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.12, weight: 2 }).addTo(map);
      map.on("click", (e: any) => {
        marker.setLatLng(e.latlng);
        circle.setLatLng(e.latlng);
        props.onChange({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
      queueMicrotask(() => map.invalidateSize());
    } catch {
      setFailed(true);
    }
  });

  // keep circle in sync when radius changes (poll prop via effect)
  // Solid reactivity: read radiusM inside a tiny interval; simpler without createEffect import cycle
  let intv: number | undefined;
  onMount(() => {
    intv = window.setInterval(() => {
      if (circle) circle.setRadius(props.radiusM);
    }, 300);
  });

  onCleanup(() => {
    if (intv) clearInterval(intv);
    try { if (map) map.remove(); } catch {}
  });

  return (
    <div
      ref={el}
      style={{
        height: "320px", "border-radius": "14px", border: "1px solid var(--color-border)", overflow: "hidden",
        background: failed() ? "#f1f5f9" : "white", display: failed() ? "grid" : "block", "place-items": failed() ? "center" : undefined,
      }}
    >
      {failed() && (
        <div style={{ "text-align": "center", padding: "24px", color: "#64748b" }}>
          <div style={{ "font-weight": "700", color: "#0f172a" }}>Peta pratinjau</div>
          <div style={{ "font-size": "13px", "margin-top": "6px" }}>Pin: {props.value.lat.toFixed(5)}, {props.value.lng.toFixed(5)} • Radius {props.radiusM} m</div>
          <div style={{ "font-size": "12px", "margin-top": "6px" }}>Klik peta untuk pindah pin (Leaflet tidak tersedia offline — nilai tetap disimpan).</div>
        </div>
      )}
    </div>
  );
}
