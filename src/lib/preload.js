export function preloadScreens() {
    const whenIdle =
        window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
    whenIdle(() => {
        import("../screens/ItemFormScreen");
        import("../screens/SettingsScreen");
        import("../screens/GeneratorScreen");
        import("../screens/NeverSaveScreen");
        import("../screens/ChangePasswordScreen");
    });
}
