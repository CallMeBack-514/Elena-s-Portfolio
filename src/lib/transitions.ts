// A sequential page fade, shared by BaseLayout's <main> and SiteFooter: the
// leaving section fades out to --bg first, then the next one fades in. Not
// Astro's built-in fade() helper, which crossfades old and new at once —
// see the section-fade-out/-in keyframes in global.css for why.
const HALF = 160; // ms; keeps the ~320ms total already agreed for the fade

const sectionFade = {
  old: { name: "section-fade-out", duration: HALF, easing: "ease", fillMode: "both" },
  // Unlike `duration`, Astro writes `delay` to CSS as-is, with no unit
  // conversion — a bare number here would render invalid, ignored CSS.
  new: {
    name: "section-fade-in",
    duration: HALF,
    delay: `${HALF}ms`,
    easing: "ease",
    fillMode: "both",
  },
};

export const pageFade = { forwards: sectionFade, backwards: sectionFade };
