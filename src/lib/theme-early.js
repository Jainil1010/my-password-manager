try {
    const setting = localStorage.getItem("pm-theme") || "system";
    const light =
        setting === "light" ||
        (setting === "system" &&
            window.matchMedia("(prefers-color-scheme: light)").matches);
    document.documentElement.setAttribute(
        "data-theme",
        light ? "light" : "dark",
    );
} catch {
    document.documentElement.setAttribute("data-theme", "dark");
}
