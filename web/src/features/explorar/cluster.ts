export interface Pin { business_id: string; lat: number; lng: number }
export type Cluster<T extends Pin> = { kind: "group"; key: string; lat: number; lng: number; items: T[] } | { kind: "pin"; key: string; item: T };

// Pins are grouped on a grid whose cell shrinks as the zoom grows; from CLUSTER_MAX_ZOOM up every pin is individual.
export const CLUSTER_MAX_ZOOM = 17;

const CELL_PX = 60;

export function clusterPins<T extends Pin>(pins: T[], zoom: number, keep: string[] = []): Array<Cluster<T>> {
  const out: Array<Cluster<T>> = [];
  const cells = new Map<string, T[]>();
  const cell = (CELL_PX * 360) / (256 * 2 ** zoom);
  for (const p of pins) {
    if (zoom >= CLUSTER_MAX_ZOOM || keep.includes(p.business_id)) { out.push({ kind: "pin", key: p.business_id, item: p }); continue; }
    const k = `${Math.floor(p.lat / cell)}:${Math.floor(p.lng / cell)}`;
    cells.set(k, [...(cells.get(k) ?? []), p]);
  }
  for (const [k, items] of cells) {
    if (items.length === 1) { out.push({ kind: "pin", key: items[0].business_id, item: items[0] }); continue; }
    const lat = items.reduce((a, p) => a + p.lat, 0) / items.length;
    const lng = items.reduce((a, p) => a + p.lng, 0) / items.length;
    out.push({ kind: "group", key: `g${zoom}:${k}`, lat, lng, items });
  }
  return out;
}
