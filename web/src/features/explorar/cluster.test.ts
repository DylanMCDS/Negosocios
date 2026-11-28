import { describe, expect, it } from "vitest";
import { CLUSTER_MAX_ZOOM, clusterPins } from "./cluster";

const near = [
  { business_id: "a", lat: 19.432, lng: -99.133 },
  { business_id: "b", lat: 19.4321, lng: -99.1331 },
  { business_id: "c", lat: 19.4322, lng: -99.1329 },
];
const far = { business_id: "z", lat: 19.5, lng: -99.2 };

describe("cluster", () => {
  it("nearby_businesses_are_grouped_with_count", () => {
    const out = clusterPins([...near, far], 13);
    const groups = out.filter((c) => c.kind === "group");
    expect(groups).toHaveLength(1);
    expect(groups[0].kind === "group" && groups[0].items).toHaveLength(3);
    expect(out.filter((c) => c.kind === "pin")).toHaveLength(1);
  });

  it("tapping_group_zooms_in", () => {
    // zooming in enough separates the same businesses, so a group tap (zoom + 2) always makes progress
    const group = clusterPins(near, 13)[0];
    expect(group.kind).toBe("group");
    expect(clusterPins(near, 13 + 4).every((c) => c.kind === "pin")).toBe(true);
    expect(clusterPins(near, CLUSTER_MAX_ZOOM).every((c) => c.kind === "pin")).toBe(true);
  });

  it("selected_business_is_never_hidden_in_group", () => {
    const out = clusterPins(near, 13, ["b"]);
    expect(out.some((c) => c.kind === "pin" && c.item.business_id === "b")).toBe(true);
    expect(out.flatMap((c) => (c.kind === "group" ? c.items : [])).some((p) => p.business_id === "b")).toBe(false);
  });

  it("filters_still_apply_to_groups", () => {
    // grouping only sees the pins it is given: filtered-out businesses never count
    const out = clusterPins(near.filter((p) => p.business_id !== "c"), 13);
    expect(out[0].kind === "group" && out[0].items.map((p) => p.business_id)).toEqual(["a", "b"]);
  });
});
