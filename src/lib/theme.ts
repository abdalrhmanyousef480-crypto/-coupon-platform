export const THEME_STORAGE_KEY = "cn_theme";

/** Runs in <head> before the first paint, so a dark page never flashes white.
 *  Saved choice first, otherwise the device setting. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}})()`;
