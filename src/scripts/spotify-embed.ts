// Shared by ShowBlock and StationBlock: reveals an Episode's or
// Appearance's own Spotify player only once a Visitor opens it (never on
// load — tests/invariants/*-lazy-embed.spec.ts), built once per element.
// Both components call this on the same page (the Main page shows both
// blocks); the module-level flag keeps the listeners from being attached
// twice.
let initialized = false;

export function initSpotifyEmbeds(): void {
  if (initialized) return;
  initialized = true;
  for (const details of document.querySelectorAll<HTMLDetailsElement>(
    "[data-spotify-episode-id]",
  )) {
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
