import {
  Map as GLMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type LayerSpecification,
  type SourceSpecification,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// The map's background worker is an .mjs file, which some web hosts label as plain
// text and browsers then refuse to run. Reading it first works on any host.
let worker: Promise<void> | undefined;
const loadWorker = () =>
  (worker ??= (async () => {
    const res = await fetch(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url));
    if (!res.ok) throw new Error(`Map worker: ${res.status}`);
    setWorkerUrl(URL.createObjectURL(new Blob([await res.text()], { type: "text/javascript" })));
  })());

export type Place = "region" | "kitwe" | "office";

const OFFICE: [number, number] = [28.22313, -12.82547]; // Luela Street, Nkana East
const PROVINCE: [[number, number], [number, number]] = [[26.78, -13.94], [29.07, -12.22]];
const VIEWS = {
  kitwe: { center: [28.225, -12.835] as [number, number], zoom: 12.3, pitch: 58, bearing: -28 },
  office: { center: [28.2212, -12.8222] as [number, number], zoom: 15.4, pitch: 62, bearing: -28 },
};

// Our own satellite pictures, sharper the closer they are to Kitwe. Each level
// lies over the one before it: [name, first zoom, last zoom, west, south, east, north].
const PICTURES: [string, number, number, number, number, number, number][] = [
  ["wide", 4, 7, 19.68750, -21.94304, 36.56250, -5.61599],
  ["near", 8, 9, 24.60938, -15.28418, 30.93750, -10.48781],
  ["prov", 10, 10, 26.36719, -14.60485, 29.53125, -11.86735],
  ["belt", 11, 12, 27.68555, -13.15438, 28.91601, -12.29707],
  ["kitwe", 12, 13, 28.03711, -12.98315, 28.43262, -12.64034],
];

const LATIN = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]] as const;
// Far-off buildings come grouped, without a height of their own.
const HEIGHT = ["coalesce", ["get", "render_height"], 5] as never;
const text = (color: string, halo: string, width = 1.6) => ({
  "text-color": color,
  "text-halo-color": halo,
  "text-halo-width": width,
});

function style(site: string): StyleSpecification {
  const sources: Record<string, SourceSpecification> = {
    // Roads, buildings and names: OpenStreetMap, served by OpenFreeMap.
    osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    heights: {
      type: "raster-dem",
      tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      encoding: "terrarium",
      tileSize: 256,
      maxzoom: 12,
    },
    border: { type: "geojson", data: `${site}/map/copperbelt.json` },
  };
  // Shading reads the heights separately so it stays crisp over the terrain.
  sources.shade = { ...sources.heights } as SourceSpecification;
  const layers: LayerSpecification[] = [
    { id: "ground", type: "background", paint: { "background-color": "#2f3a27" } },
  ];
  for (const [name, minzoom, maxzoom, ...bounds] of PICTURES) {
    sources[name] = {
      type: "raster",
      tiles: [`${site}/map/${name}/{z}/{x}/{y}.webp`],
      tileSize: 512,
      minzoom,
      maxzoom,
      bounds: bounds as [number, number, number, number],
    };
    layers.push({
      id: name,
      type: "raster",
      source: name,
      // The widest pictures are out of sight once zoomed in, so stop drawing them.
      maxzoom: { wide: 10, near: 12, prov: 14 }[name] ?? 24,
      paint: { "raster-fade-duration": 250 },
    });
  }
  const road = (id: string, classes: string[], minzoom: number, color: string, widths: [number, number][], opacity = 0.9): LayerSpecification => ({
    id,
    type: "line",
    source: "osm",
    "source-layer": "transportation",
    minzoom,
    filter: ["in", ["get", "class"], ["literal", classes]],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": color,
      "line-opacity": opacity,
      "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], ...widths.flat()] as never,
    },
  });
  layers.push(
    {
      id: "relief",
      type: "hillshade",
      source: "shade",
      paint: {
        "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 7, 0.55, 13, 0.3],
        "hillshade-shadow-color": "#0b1712",
        "hillshade-highlight-color": "#fff1d0",
        "hillshade-accent-color": "#1c2a20",
      },
    },
    road("streets", ["minor", "service", "track"], 13, "#efe6d6", [[13, 0.6], [16, 5], [18, 14]], 0.75),
    road("rail", ["rail"], 11, "#20262e", [[11, 0.8], [16, 3]], 0.8),
    road("main-edge", ["motorway", "trunk", "primary", "secondary", "tertiary"], 8, "#20262e", [[8, 1.4], [12, 3.4], [16, 13], [18, 30]], 0.55),
    road("main", ["secondary", "tertiary"], 11, "#ffffff", [[11, 0.8], [16, 8], [18, 20]]),
    road("trunk", ["motorway", "trunk", "primary"], 7, "#ffe39a", [[7, 0.7], [12, 2], [16, 10], [18, 24]]),
    {
      id: "countries",
      type: "line",
      source: "osm",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": "#ffffff", "line-opacity": 0.55, "line-width": 1.2, "line-dasharray": [3, 2] },
    },
    { id: "border-glow", type: "line", source: "border", layout: { "line-join": "round" }, paint: { "line-color": "#f2c200", "line-opacity": 0.35, "line-width": 14, "line-blur": 12 } },
    { id: "border-edge", type: "line", source: "border", layout: { "line-join": "round" }, paint: { "line-color": "#20262e", "line-opacity": 0.8, "line-width": 5.5 } },
    { id: "border", type: "line", source: "border", layout: { "line-join": "round" }, paint: { "line-color": "#f2c200", "line-width": 3 } },
    {
      id: "buildings",
      type: "fill-extrusion",
      source: "osm",
      "source-layer": "building",
      minzoom: 13.5,
      paint: {
        "fill-extrusion-color": ["interpolate", ["linear"], HEIGHT, 0, "#e9e2d6", 12, "#d3dbe0", 30, "#b9cbd3"],
        "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 14.5, HEIGHT],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 0.95,
        "fill-extrusion-vertical-gradient": true,
      },
    },
    {
      id: "street-names",
      type: "symbol",
      source: "osm",
      "source-layer": "transportation_name",
      minzoom: 13,
      layout: { "symbol-placement": "line", "text-field": LATIN as never, "text-font": ["Noto Sans Regular"], "text-size": 12 },
      paint: text("#ffffff", "#20262e"),
    },
    {
      id: "suburbs",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      minzoom: 11,
      filter: ["in", ["get", "class"], ["literal", ["suburb", "neighbourhood", "quarter", "village"]]],
      layout: { "text-field": LATIN as never, "text-font": ["Noto Sans Regular"], "text-size": 13, "text-max-width": 8 },
      paint: text("#ffffff", "#20262e"),
    },
    {
      id: "towns",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      filter: ["in", ["get", "class"], ["literal", ["city", "town"]]],
      layout: {
        "text-field": LATIN as never,
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 6, 12, 12, 18],
        "text-max-width": 8,
        // Keeps Kitwe's name clear of the office marker.
        "text-offset": ["match", ["get", "name"], "Kitwe", ["literal", [-1.6, 1]], ["literal", [0, 0]]],
        "symbol-sort-key": ["get", "rank"],
      },
      paint: text("#ffffff", "#20262e", 2),
    },
    {
      id: "nations",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      maxzoom: 8,
      filter: ["==", ["get", "class"], "country"],
      layout: { "text-field": LATIN as never, "text-font": ["Noto Sans Bold"], "text-size": 15, "text-max-width": 9 },
      paint: text("#ffe39a", "#20262e", 2),
    }
  );
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources,
    layers,
    terrain: { source: "heights", exaggeration: 2.4 },
    sky: {
      "sky-color": "#5fa3c7",
      "horizon-color": "#dfeaf0",
      "fog-color": "#c6d5da",
      "sky-horizon-blend": 0.7,
      "horizon-fog-blend": 0.6,
      "fog-ground-blend": 0.82,
    },
    light: { anchor: "map", position: [1.4, 215, 42], intensity: 0.45, color: "#fff4e0" },
  };
}

/** A live map of the Copperbelt in the given box, starting on the whole province. */
export async function createMap(container: HTMLElement, pin: HTMLElement, still: boolean) {
  await loadWorker();
  const map = new GLMap({
    container,
    style: style(window.location.origin),
    bounds: PROVINCE,
    maxZoom: 17.5,
    maxPitch: 66,
    maxBounds: [[23.2, -17.4], [32.6, -8.8]],
    // Page scrolling keeps working over the map: Ctrl + scroll or two fingers move it.
    cooperativeGestures: true,
    attributionControl: false,
    pixelRatio: Math.min(window.devicePixelRatio, 1.5),
  });
  map.addControl(new NavigationControl({ visualizePitch: true }), "bottom-right");
  new Marker({ element: pin, anchor: "bottom", opacityWhenCovered: "1" }).setLngLat(OFFICE).addTo(map);

  // Keep the edge of the satellite pictures out of view: no further out than the
  // whole province, and less tilt the further out the visitor is.
  // Tilting brings the near side closer, so narrow boxes need a little more room.
  const wholeProvince = () => {
    const zoom = map.cameraForBounds(PROVINCE, { padding: 24, bearing: 0 })?.zoom ?? 7;
    return container.clientWidth < container.clientHeight * 1.7 ? zoom - 0.3 : zoom;
  };
  let widest = wholeProvince();
  const limit = () => {
    widest = wholeProvince();
    map.setMinZoom(widest - 0.25);
  };
  limit();
  map.on("resize", limit);
  map.setTransformCameraUpdate(({ zoom, pitch }) => ({
    pitch: Math.min(pitch, Math.max(50, 50 + (zoom - widest) * 12)),
  }));

  const go = (place: Place, animate = !still) => {
    const view =
      place === "region"
        ? { ...map.cameraForBounds(PROVINCE, { padding: 24, bearing: 0 }), zoom: widest, pitch: 50, bearing: 0 }
        : VIEWS[place];
    if (animate) map.flyTo({ ...view, duration: 4200, curve: 1.3, essential: true });
    else map.jumpTo(view);
  };
  go("region", false);
  return { map, go };
}
