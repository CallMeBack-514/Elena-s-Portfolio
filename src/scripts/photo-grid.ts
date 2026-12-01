// Rebuilds .photo-grid (Modèle vivant, spec: art) from CSS-columns masonry
// into explicit, evenly height-balanced columns. CSS multi-column balance
// picks its break points from an estimated height, not the real content, so
// it can leave one column well taller than its neighbours — stranding the
// grid's last item alone at that depth, which reads as "floating in the
// centre" rather than settled against either edge. This does real greedy
// bin-packing instead: walk the items in order, each time adding the next
// one to whichever column is currently shortest, using each photo's real
// aspect ratio (from the <img>'s width/height attributes, set by Astro's
// Picture for layout-shift prevention — already correct before the image
// bytes ever load, so no wait-for-load step is needed here).
const COLUMN_BREAKPOINTS = [
  { maxWidth: 480, columns: 1 },
  { maxWidth: 820, columns: 2 },
];

function columnCountFor(width: number): number {
  for (const { maxWidth, columns } of COLUMN_BREAKPOINTS) {
    if (width < maxWidth) return columns;
  }
  return 3;
}

function rebuild(grid: HTMLElement) {
  const items = [...grid.querySelectorAll<HTMLElement>(".photo-grid-item")];
  const columnCount = columnCountFor(grid.clientWidth || window.innerWidth);

  const columns: HTMLElement[] = [];
  const heights: number[] = [];
  for (let i = 0; i < columnCount; i++) {
    const col = document.createElement("div");
    col.className = "photo-grid-col";
    columns.push(col);
    heights.push(0);
  }

  for (const item of items) {
    const img = item.querySelector("img");
    const ratio = img && img.width > 0 ? img.height / img.width : 1;
    let shortest = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    columns[shortest].append(item);
    heights[shortest] += ratio;
  }

  grid.replaceChildren(...columns);
  grid.classList.add("photo-grid--js");
}

export function initPhotoGrids() {
  let lastColumnCount = -1;
  function rebuildAll() {
    const grids = [...document.querySelectorAll<HTMLElement>(".photo-grid")];
    if (grids.length === 0) return;
    const columnCount = columnCountFor(window.innerWidth);
    if (columnCount === lastColumnCount) return;
    lastColumnCount = columnCount;
    for (const grid of grids) rebuild(grid);
  }

  rebuildAll();

  let resizeTimer: number | undefined;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(rebuildAll, 150);
  });

  // The ClientRouter swaps <main> without a full reload, so this module's
  // top-level code (and the listeners above) only ever run once — rebuild
  // on every swap too, like bg-pattern.ts does, since a freshly swapped-in
  // .photo-grid hasn't been bin-packed yet and `lastColumnCount` from the
  // previous page would otherwise skip it.
  document.addEventListener("astro:page-load", () => {
    lastColumnCount = -1;
    rebuildAll();
  });
}
