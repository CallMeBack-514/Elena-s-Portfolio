// Shared by ShowBlock and StationBlock: reveals an Episode's or
// Appearance's own Spotify player only once a Visitor opens it (never on
// load — tests/invariants/*-lazy-embed.spec.ts), built once per element.
// Both components call this on the same page (the Main page shows both
// blocks) and again after every client-side navigation (the ClientRouter
// swaps <main> without reloading); the per-element flag keeps a given
// <details> from getting a second listener, whichever call reaches it
// first, without needing a module-level "done forever" flag that would
// also block the fresh <details> a later navigation swaps in.
export function initSpotifyEmbeds(): void {
  for (const details of document.querySelectorAll<HTMLDetailsElement>(
    "[data-spotify-episode-id]:not([data-spotify-ready])",
  )) {
    details.dataset.spotifyReady = "true";
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      const embed = details.querySelector<HTMLDivElement>(".episode-embed");
      const episodeId = details.dataset.spotifyEpisodeId;
      if (!embed || !episodeId || embed.hasChildNodes()) return;

      const iframe = document.createElement("iframe");
      iframe.src = `https://open.spotify.com/embed/episode/${episodeId}`;
      iframe.width = "100%";
      iframe.height = "152";
      iframe.loading = "lazy";
      iframe.title = details.querySelector(".episode-title")?.textContent ?? "";
      iframe.style.border = "0";
      iframe.allow = "encrypted-media";
      embed.appendChild(iframe);
    });
  }
}
