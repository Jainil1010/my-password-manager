const CACHE_KEY = "pm-theme";

export function resolveTheme(setting) {
    if (setting === "light" || setting === "dark") return setting;
    return window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
}

export function applyTheme(setting) {
    document.documentElement.dataset.theme = resolveTheme(setting);
    try {
        localStorage.setItem(CACHE_KEY, setting);
    } catch {}
}
