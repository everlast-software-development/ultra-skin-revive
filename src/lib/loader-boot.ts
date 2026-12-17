/**
 * Shared by the root layout (server) and the loading screen (client), so it
 * stays free of browser-only imports. See src/lib/loader.ts.
 */

/** <html> classes: the screen holds the page / is still up while it leaves / CSS fallback fade. */
export const LOADING = "loading";
export const LOADER_OUT = "loader-out";
export const LOADER_FADE = "loader-fade";

/** sessionStorage key: the screen has played in this browser session. */
export const LOADER_SEEN_KEY = "usr:intro";

/**
 * Seconds from the screen's first frame. The reveal starts once the window
 * has loaded and the fonts are in, but never before `min` (so the intro can
 * play) and never after `cap` (a slow image must not hold the site). `hard`
 * is the last resort if the screen's own code never takes over.
 */
export const TIMING = {
  min: 0.85,
  cap: 1.75,
  reducedMin: 0.3,
  reducedCap: 0.8,
  hard: 4,
} as const;

/**
 * Runs in <head> before the first paint.
 * - `js`: the page may hide content that JS will reveal.
 * - `loading`: first page of the session only; shows the screen and locks the
 *   scroll from the very first frame, so the page never flashes before it.
 *   Without JS (or with storage blocked) nothing is marked and nothing shows.
 * - Records when the screen first painted (the first frame; until then, now)
 *   and, if no script ever takes over (bundle failed to load), fades the
 *   screen out on its own.
 */
export const LOADER_BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");try{if(sessionStorage.getItem("${LOADER_SEEN_KEY}"))return;sessionStorage.setItem("${LOADER_SEEN_KEY}","1")}catch(e){return}d.classList.add("${LOADING}");window.__reviveT0=performance.now();requestAnimationFrame(function(){window.__reviveT0=performance.now()});setTimeout(function(){if(!d.classList.contains("${LOADING}"))return;d.classList.add("${LOADER_OUT}","${LOADER_FADE}");d.classList.remove("${LOADING}");setTimeout(function(){d.classList.remove("${LOADER_OUT}","${LOADER_FADE}")},600)},${(TIMING.hard + 0.5) * 1000})})()`;
