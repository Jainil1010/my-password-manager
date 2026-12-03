import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../lib/settings";

const SettingsContext = createContext({
    settings: DEFAULT_SETTINGS,
    loaded: false,
    update: async () => {},
});

export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        loadSettings().then((s) => {
            setSettings(s);
            setLoaded(true);
        });

        const onChanged = (changes, area) => {
            if (area === "local" && changes.settings)
                loadSettings().then(setSettings);
        };
        chrome.storage.onChanged.addListener(onChanged);
        return () => chrome.storage.onChanged.removeListener(onChanged);
    }, []);

    const update = useCallback(async (partial) => {
        setSettings((s) => ({ ...s, ...partial }));
        await saveSettings(partial);
    }, []);

    return (
        <SettingsContext.Provider value={{ settings, loaded, update }}>
            {children}
        </SettingsContext.Provider>
    );
}
