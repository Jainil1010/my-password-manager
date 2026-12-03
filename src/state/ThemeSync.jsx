import { useEffect } from "react";
import { useSettings } from "./SettingsContext";
import { applyTheme } from "../lib/theme";

export default function ThemeSync() {
    const { settings, loaded } = useSettings();

    useEffect(() => {
        if (!loaded) return;
        applyTheme(settings.theme);
        if (settings.theme !== "system") return;
        const media = window.matchMedia("(prefers-color-scheme: light)");
        const onChange = () => applyTheme("system");
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, [loaded, settings.theme]);
    return null;
}
