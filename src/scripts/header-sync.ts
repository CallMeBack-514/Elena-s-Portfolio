// The header and nav are transition:persist, scoped per Language (see
// BaseLayout's transition:name), so the ClientRouter never touches them
// while a Visitor stays in one Language — no blip, but also no fresh
// server render. These two bits of the header still depend on which page
// within that Language we're on, so they're recomputed from the URL on
// every "astro:page-load" (first load included) instead.
function pathSegments(): string[] {
  return location.pathname.split("/").filter(Boolean); // ["fr","articles","le-devoir"]
}

// The masthead is <h1> only on the Main page, <p class="mast-name">
// everywhere else (see BaseLayout); both share the same styling (global.css
// ".mast h1, .mast-name"), so swapping the tag never shifts anything.
export function syncMasthead(): void {
  const mast = document.querySelector<HTMLElement>(".mast .wrap > :first-child");
  if (!mast) return;
  const isMain = pathSegments().length <= 1;
  const isH1 = mast.tagName === "H1";
  if (isMain === isH1) return;
  const next = document.createElement(isMain ? "h1" : "p");
  if (!isMain) next.className = "mast-name";
  next.textContent = mast.textContent;
  mast.replaceWith(next);
}

// Crossing Languages (via one of these links) never persists — a different
// transition:name on the destination header means the ClientRouter renders
// it fresh in the new Language, already correct. Only the path after the
// Language prefix can go stale while persisted within one Language.
export function syncLanguageLinks(): void {
  const langNav = document.querySelector<HTMLElement>(".langs");
  if (!langNav) return;
  const [, ...rest] = pathSegments();
  const suffix = rest.length > 0 ? `${rest.join("/")}/` : "";
  for (const link of langNav.querySelectorAll<HTMLAnchorElement>("a[hreflang]")) {
    link.href = `/${link.hreflang}/${suffix}`;
  }
}
