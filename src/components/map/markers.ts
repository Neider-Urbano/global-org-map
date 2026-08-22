import L from "leaflet";

export function hqIcon(logo: string | null, selected: boolean): L.DivIcon {
  const size = selected ? 56 : 28;
  const html = `
    <div class="gom-hq ${selected ? "selected" : ""}">
      <span class="ring r1"></span>
      ${selected ? '<span class="ring r2"></span>' : ""}
      ${selected ? '<span class="radar"></span>' : ""}
      <span class="core">${logo || "◈"}</span>
    </div>`;
  return L.divIcon({
    className: "gom-marker",
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export function dotIcon(active: boolean): L.DivIcon {
  const html = `
    <div class="gom-dot ${active ? "" : "inactive"}">
      <span class="halo"></span>
      <span class="dot"></span>
    </div>`;
  return L.divIcon({
    className: "gom-marker",
    html,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export function branchIcon(active: boolean): L.DivIcon {
  const html = `
    <div class="gom-branch ${active ? "" : "inactive"}">
      <span class="hex"></span>
    </div>`;
  return L.divIcon({
    className: "gom-marker",
    html,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}
