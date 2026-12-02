// Extends the two hand-drawn corner pairs (spec: main-page) into a repeating
// vertical pattern down both sides of any page taller than one viewport.
// The first pair (top-left/top-right, pinned at the fold) stays in the
// static markup so it still shows with JavaScript disabled; this only adds
// tiles below that. Both sides repeat at the same interval — the original
// left spacing (top-left to bottom-left, see the translateY(-150%) on
// .bg-corner-bl in global.css) — rather than each side's own slightly
// different original interval, which could shrink below the tile size on
// short viewports and make tiles overlap.
const ROW_CLASS = "bg-pattern-row";

const LEFT_TOP_IMAGE = "/images/bg/corner-top-left.jpg";
const LEFT_BOTTOM_IMAGE = "/images/bg/corner-bottom-left.jpg";
const RIGHT_TOP_IMAGE = "/images/bg/corner-top-right.jpg";
const RIGHT_BOTTOM_IMAGE = "/images/bg/corner-bottom-right.jpg";

// Measured, never recomputed: global.css sizes a doodle from the gutter
// either side of .wrap, so the number depends on the window, the reader's
// font size and the --doodle-min collapse all at once. Reading the box the
// browser actually laid out keeps one source of truth in the stylesheet.
// 0 means the gutter is too narrow to hold one and CSS has collapsed it,
// which is also the answer to "how many tiles go down the sides": none.
function boxSize() {
  const corner = document.querySelector(".bg-corner-tl");
  return corner ? corner.getBoundingClientRect().width : 0;
}

function makeTile(side: "left" | "right", image: string, top: number) {
  const tile = document.createElement("div");
  tile.className = `bg-pattern-tile ${ROW_CLASS}`;
  tile.style.top = `${top}px`;
  tile.style[side] = "0";
  tile.style.backgroundImage = `url("${image}")`;
  tile.setAttribute("aria-hidden", "true");
  return tile;
}

// The static pair's CSS pins it at `top: 100vh` (fine with JS disabled, and
// on any page whose real content already runs past one viewport). On a
// short page (e.g. Contact) that fixed offset lands past the real content
// end, forcing the document taller than its content just to fit this one
// decoration — which strands the footer, itself sized to the real content,
// floating well above the page's now-artificial bottom. Clamp the pair's
// top so its own bottom edge never exceeds the footer's, i.e. the real end
// of content: below the fold on tall pages (unchanged), flush with the
// footer on short ones (spec: main-page's "line at the page bottom").
function positionBottomBand(box: number): number {
  const band = document.querySelector<HTMLElement>(".bg-band-bottom");
  const footer = document.querySelector("footer");
  if (!band || !footer) return window.innerHeight;

  const contentBottom = footer.getBoundingClientRect().bottom + window.scrollY;
  const top = Math.min(window.innerHeight, Math.max(0, contentBottom - box));
  band.style.top = `${top}px`;
  return top;
}

function buildRows() {
  for (const el of document.querySelectorAll(`.${ROW_CLASS}`)) el.remove();

  const box = boxSize();
  if (box === 0) return;

  const bandTop = positionBottomBand(box);

  // .bg-corner-tr sits translateY(35%) below the top-left pair, so the
  // right column's first tile keeps starting that bit lower; everything
  // after that repeats at the same interval as the left column.
  const trOffset = box * 0.35;
  const interval = bandTop - box * 1.5; // tl (top: 0) to bl

  const total = document.documentElement.scrollHeight;
  const frag = document.createDocumentFragment();

  // n starts at 2: n=1 would land exactly on the static bottom pair's
  // position (interval is the top-pair-to-bottom-pair distance), duplicating it.
  for (let n = 2; interval > 0 && n * interval < total; n++) {
    const image = n % 2 === 0 ? LEFT_TOP_IMAGE : LEFT_BOTTOM_IMAGE;
    frag.append(makeTile("left", image, n * interval));
  }

  for (let n = 2; interval > 0 && trOffset + n * interval < total; n++) {
    const image = n % 2 === 0 ? RIGHT_TOP_IMAGE : RIGHT_BOTTOM_IMAGE;
    frag.append(makeTile("right", image, trOffset + n * interval));
  }

  document.body.append(frag);
}

export function initBgPattern() {
  buildRows();

  // Late content (Spotify/Instagram embeds, web fonts) can grow the page
  // after first paint; recompute once things settle.
  window.addEventListener("load", buildRows);
  window.setTimeout(buildRows, 800);

  let resizeTimer: number | undefined;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(buildRows, 150);
  });

  // The ClientRouter swaps <main> without a full reload, so this module's
  // top-level code (and the listeners above) only ever run once. The tiles
  // this div holds are decorative markup, not persisted (only the two
  // static corner pairs are), so they vanish on every swap; rebuild them for
  // the new page's height, which this listener alone keeps catching.
  document.addEventListener("astro:page-load", () => {
    buildRows();
    window.setTimeout(buildRows, 800);
  });
}
