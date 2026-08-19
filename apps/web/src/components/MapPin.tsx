/**
 * Leaflet map with a draggable pin and a radius circle.
 *
 * - Type-safe Leaflet usage (no `any`): we import the Leaflet value for
 *   side effects (map/circle creation) and only use the named types
 *   `Map`, `Marker`, `Circle` from "leaflet".
 * - Uses a custom `DivIcon` so the default marker asset URLs (which break
 *   under bundlers) are never needed.
 * - Radius circle stays in sync with the `radiusM` prop (2A.5).
 */

import "leaflet/dist/leaflet.css";
import L, {
  type Circle as LeafletCircle,
  type Map as LeafletMap,
  type Marker as LeafletMarker,
} from "leaflet";
import { Show, createEffect, createSignal, onCleanup, onMount } from "solid-js";
import { RADIUS_MAX_M, RADIUS_MIN_M } from "@attedance/shared";

export interface MapPinProps {
  lat: number;
  lng: number;
  radiusM: number;
  onPositionChange: (lat: number, lng: number) => void;
  onRadiusChange?: (radiusM: number) => void;
  /** Scale the visible radius circle by this factor (metres per pixel). */
  radiusScale?: number;
  height?: string;
}

/** Custom pin marker (inline SVG) rendered via Leaflet DivIcon. */
const pinIcon = L.divIcon({
  className: "attedance-pin",
  html: `
    <svg width="34" height="42" viewBox="0 0 24 24" fill="none"
         stroke="#0D9488" stroke-width="2" stroke-linecap="round"
         stroke-linejoin="round" style="filter: drop-shadow(0 1px 2px rgba(0,0,0,0.2));">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="#0D9488" stroke="none"/>
      <circle cx="12" cy="10" r="3" fill="#FFFFFF" stroke="#0D9488"/>
    </svg>`,
  iconSize: [34, 42],
  iconAnchor: [17, 42],
});

export function MapPin(props: MapPinProps) {
  let containerRef: HTMLDivElement | undefined;
  let map: LeafletMap | undefined;
  let marker: LeafletMarker | undefined;
  let circle: LeafletCircle | undefined;

  const [mapReady, setMapReady] = createSignal(false);
  const radiusText = () => props.radiusM;

  onMount(() => {
    if (!containerRef) return;
    map = L.map(containerRef, { scrollWheelZoom: true }).setView([props.lat, props.lng], 16);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    marker = L.marker([props.lat, props.lng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    circle = L.circle([props.lat, props.lng], {
      radius: props.radiusM,
      color: "#0D9488",
      weight: 2,
      fillColor: "#0D9488",
      fillOpacity: 0.12,
    }).addTo(map);

    marker.on("dragend", () => {
      const position = marker?.getLatLng();
      if (position) {
        const lat = Math.round(position.lat * 1e6) / 1e6;
        const lng = Math.round(position.lng * 1e6) / 1e6;
        props.onPositionChange(lat, lng);
        map?.panTo([lat, lng]);
      }
    });

    setMapReady(true);
  });

  // Keep the radius circle in sync when the prop changes (slider).
  createEffect(() => {
    if (!mapReady()) return;
    const radius = radiusText();
    if (radius >= RADIUS_MIN_M && radius <= RADIUS_MAX_M) {
      circle?.setRadius(radius);
    }
  });

  onCleanup(() => {
    map?.remove();
    map = undefined;
    marker = undefined;
    circle = undefined;
  });

  return (
    <div class="map-wrap" style={{ height: props.height ?? "380px" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%", "min-height": "360px" }} />
      <Show when={mapReady()}>
        <div
          style={{
            position: "absolute",
            bottom: "8px",
            left: "8px",
            background: "var(--color-card)",
            border: "1px solid var(--color-border)",
            "border-radius": "8px",
            padding: "6px 10px",
            "font-size": "0.78rem",
            "font-weight": "600",
            color: "var(--color-muted-foreground)",
            "z-index": "500",
          }}
        >
          Radius: {radiusText()} m
        </div>
      </Show>
    </div>
  );
}
