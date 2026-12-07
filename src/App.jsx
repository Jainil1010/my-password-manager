import { useEffect, useState } from "react";
import { openVaultWithKey, vaultExists } from "./lib/vault.js";
import {
    getSession,
    removeSession,
    setSession,
    touchSession,
} from "./lib/session.js";
import { ToastProvider } from "./ui/Toast.jsx";
import { ShieldCheck } from "lucide-react";
import { VaultProvider } from "./state/VaultContext.jsx";
import { MemoryRouter } from "react-router";
import AppRoutes from "./AppRoutes.jsx";
import CreateVaultScreen from "./screens/CreateVaultScreen.jsx";
import UnlockScreen from "./screens/UnlockScreen.jsx";
import { SettingsProvider } from "./state/SettingsContext.jsx";
import ThemeSync from "./state/ThemeSync.jsx";
import { Delayed, HomeSkeleton } from "./ui/skeletons.jsx";

export default function App() {
    const [status, setStatus] = useState("loading");
    const [currentSession, setCurrentSession] = useState(null);

    useEffect(() => {
        async function init() {
            if (!(await vaultExists())) return setStatus("create");
            const sessionKey = await getSession();
            if (sessionKey) {
                try {
                    const vault = await openVaultWithKey(sessionKey);
                    touchSession();
                    setCurrentSession({ key: sessionKey, vault });
                    return setStatus("unlocked");
                } catch {
                    await removeSession();
                }
            }
            setStatus("unlock");
        }
        init();
    }, []);

    async function handleUnlocked(key, vault) {
        await setSession(key);
        setCurrentSession({ key, vault });
        setStatus("unlocked");
    }

    async function handleLock() {
        chrome.runtime.sendMessage({ type: "CLIPBOARD_FLUSH" }).catch(() => {});
        await removeSession();
        setCurrentSession(null);
        setStatus("unlock");
    }

    async function handleKeyChanged(key) {
        await setSession(key);
        setCurrentSession((s) => ({ ...s, key }));
    }

    return (
        <SettingsProvider>
            <ThemeSync />
            <ToastProvider>
                {status === "loading" && (
                    <Delayed ms={150}>
                        <HomeSkeleton />
                    </Delayed>
                )}
                {status === "create" && (
                    <CreateVaultScreen onCreated={handleUnlocked} />
                )}
                {status === "unlock" && (
                    <UnlockScreen onUnlocked={handleUnlocked} />
                )}
                {status === "unlocked" && (
                    <VaultProvider
                        initialVault={currentSession.vault}
                        cryptoKey={currentSession.key}
                        onLock={handleLock}
                        onKeyChanged={handleKeyChanged}>
                        <MemoryRouter>
                            <AppRoutes />
                        </MemoryRouter>
                    </VaultProvider>
                )}
            </ToastProvider>
        </SettingsProvider>
    );
}
