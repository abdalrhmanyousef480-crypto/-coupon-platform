export const THEME_STORAGE_KEY = "cn_theme";

/** Runs in <head> before the first paint, so a dark page never flashes white.
 *  Always light unless the visitor picked dark with the toggle; the device setting is ignored
 *  (owner decision, 26 Dec 2026). */
export const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;
