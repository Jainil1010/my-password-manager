import { useToast } from "../ui/Toast";
import { useVault } from "../state/VaultContext";
import { useRef, useState } from "react";
import { removeSession, touchSession } from "../lib/session";
import { exportBackup, importBackup } from "../lib/backup";
import { removeData } from "../lib/storage";
import ScreenHeader from "../ui/ScreenHeader";
import {
    ChevronRight,
    Download,
    ExternalLink,
    KeyRound,
    Lock,
    Trash2,
    Upload,
} from "lucide-react";
import ConfirmDialog from "../ui/ConfirmDialog";
import Switch from "../ui/Switch";
import { useSettings } from "../state/SettingsContext";
import Segmented from "../ui/Segmented";
import { useNav } from "../lib/useNav";
import { Delayed, SettingsSkeleton } from "../ui/skeletons";

const AUTO_LOCK_OPTIONS = [
    [1, "1 minute"],
    [5, "5 minutes"],
    [15, "15 minutes"],
    [30, "30 minutes"],
    [60, "1 hour"],
    [0, "Until browser closes"],
];

function Group({ title, children }) {
    return (
        <section>
            <h2 className="mb-1 px-1 text-xs font-medium uppercase tracking-wide text-muted">
                {title}
            </h2>
            <div className="divide-y divide-line overflow-hidden rounded-xl bg-surface border border-line">
                {children}
            </div>
        </section>
    );
}

function Row({ icon: Icon, label, hint, onClick, right, danger = false }) {
    const Tag = onClick ? "button" : "div";
    return (
        <Tag
            type={onClick ? "button" : undefined}
            onClick={onClick}
            className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm ${onClick ? "hover:bg-raised" : ""} ${danger ? "text-danger" : ""}`}>
            {Icon && <Icon size={18} className={danger ? "" : "text-muted"} />}
            <span className="min-w-0 flex-1">
                <span className="block">{label}</span>
                {hint && (
                    <span className="block text-xs text-muted">{hint}</span>
                )}
            </span>
            {right}
        </Tag>
    );
}

export default function SettingsScreen() {
    const nav = useNav();
    const toast = useToast();
    const { lock } = useVault();
    const fileRef = useRef(null);
    const [pendingFile, setPendingFile] = useState(null);
    const [eraseOpen, setEraseOpen] = useState(false);
    const [clearNeverOpen, setClearNeverOpen] = useState(false);
    const { settings, update, loaded } = useSettings();

    async function changeAutoLock(e) {
        await update({ autoLockMinutes: Number(e.target.value) });
        await touchSession();
        toast("Auto-lock updated");
    }

    async function handleExport() {
        try {
            await exportBackup();
            toast("Backup downloaded");
        } catch (err) {
            toast(err.message);
        }
    }

    async function handleImport() {
        try {
            await importBackup(pendingFile);
            window.location.reload();
        } catch (err) {
            setPendingFile(null);
            toast(err.message, 3500);
        }
    }

    async function handleErase() {
        await removeData("vault");
        await removeSession();
        window.location.reload();
    }

    return (
        <div className="flex h-full flex-col">
            <ScreenHeader title="Settings" />
            <main className="flex-1 space-y-4 overflow-y-auto p-3">
                {!loaded ? (
                    <Delayed ms={120}>
                        <SettingsSkeleton />
                    </Delayed>
                ) : (
                    <>
                        <Group title="Appearance">
                            <Row
                                label="Theme"
                                hint="Follow your system, or choose one"
                                right={
                                    <Segmented
                                        label="Theme"
                                        value={settings.theme}
                                        onChange={(theme) => update({ theme })}
                                        options={[
                                            ["system", "System"],
                                            ["light", "Light"],
                                            ["dark", "Dark"],
                                        ]}
                                    />
                                }
                            />
                            <Row
                                label="Website icons"
                                hint={
                                    settings.favicons === "browser"
                                        ? "Uses icons your browser already has. Nothing is sent anywhere."
                                        : settings.favicons === "online"
                                          ? "Asks an online icon service for every site you save. It can see which sites you use."
                                          : "Letters only."
                                }
                                right={
                                    <select
                                        value={settings.favicons}
                                        onChange={(e) =>
                                            update({ favicons: e.target.value })
                                        }
                                        className="rounded-lg bg-raised px-2 py-1.5 text-xs outline-none">
                                        <option value="browser">Browser</option>
                                        <option value="online">Online</option>
                                        <option value="off">Off</option>
                                    </select>
                                }
                            />
                        </Group>
                        <Group title="Security">
                            <Row
                                icon={KeyRound}
                                label="Change master password"
                                onClick={() => nav.push("/change-password")}
                                right={
                                    <ChevronRight
                                        size={16}
                                        className="text-muted"
                                    />
                                }
                            />
                            <Row
                                label="Auto-lock"
                                hint="Lock after no activity"
                                right={
                                    <select
                                        value={settings.autoLockMinutes}
                                        onChange={changeAutoLock}
                                        className="rounded-lg bg-raised px-2 py-1.5 text-xs outline-none">
                                        {AUTO_LOCK_OPTIONS.map(
                                            ([value, label]) => (
                                                <option
                                                    key={value}
                                                    value={value}>
                                                    {label}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                }
                            />
                            <Row icon={Lock} label="Lock now" onClick={lock} />
                            <Row
                                label="Clear clipboard"
                                hint="After copying a password"
                                right={
                                    <select
                                        value={settings.clipboardClearSeconds}
                                        onChange={(e) =>
                                            update({
                                                clipboardClearSeconds: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="rounded-lg bg-raised px-2 py-1.5 text-xs outline-none">
                                        <option value={0}>Never</option>
                                        <option value={30}>30 seconds</option>
                                        <option value={60}>1 minute</option>
                                        <option value={120}>2 minutes</option>
                                    </select>
                                }
                            />
                        </Group>
                        <Group title="Autofill">
                            <Row
                                label="Inline suggestions"
                                hint="Show a key icon in login fields"
                                right={
                                    <Switch
                                        label="Inline suggestions"
                                        checked={settings.inlineSuggestions}
                                        onChange={(v) =>
                                            update({ inlineSuggestions: v })
                                        }
                                    />
                                }
                            />
                            <Row
                                label="Offer to save logins"
                                hint="Ask after you sign in"
                                right={
                                    <Switch
                                        label="Offer to save logins"
                                        checked={settings.offerToSave}
                                        onChange={(v) =>
                                            update({ offerToSave: v })
                                        }
                                    />
                                }
                            />
                            <Row
                                label="Never save list"
                                hint={`${settings.neverSaveSites.length} site(s). Tap to clear`}
                                onClick={() => nav.push("/never-save")}
                                right={
                                    <ChevronRight
                                        size={16}
                                        className="text-muted"
                                    />
                                }
                            />
                            <Row
                                label="Keyboard shortcut"
                                hint="Fill the login on this page. Tap to change it"
                                onClick={() =>
                                    chrome.tabs.create({
                                        url: "chrome://extensions/shortcuts",
                                    })
                                }
                            />
                        </Group>
                        <Group title="Generated passwords">
                            <Row
                                label="Length"
                                hint="Form password made in sign-up forms"
                                right={
                                    <select
                                        value={settings.generatorLength}
                                        onChange={(e) =>
                                            update({
                                                generatorLength: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="rounded-lg bg-raised px-2 py-1.5 text-xs outline-none">
                                        {[12, 16, 20, 24, 32, 48].map((n) => (
                                            <option key={n} value={n}>
                                                {n} characters
                                            </option>
                                        ))}
                                    </select>
                                }
                            />
                            <Row
                                label="Include symbols"
                                hint="Turn off is a site rejects special characters"
                                right={
                                    <Switch
                                        label="Include symbols"
                                        checked={settings.generatorSymbols}
                                        onChange={(v) =>
                                            update({ generatorSymbols: v })
                                        }
                                    />
                                }
                            />
                        </Group>
                        <Group title="Tools">
                            <Row
                                icon={KeyRound}
                                label="Password generator"
                                onClick={() => nav.push("/generator")}
                                right={
                                    <ChevronRight
                                        size={16}
                                        className="text-muted"
                                    />
                                }
                            />
                        </Group>
                        <Group title="Backup">
                            <Row
                                icon={Download}
                                label="Export backup"
                                hint="Encrypted file, needs your master password"
                                onClick={handleExport}
                            />
                            <Row
                                icon={Upload}
                                label="Import backup"
                                hint="Replaces the current vault"
                                onClick={() => fileRef.current?.click()}
                            />
                            <Row
                                icon={ExternalLink}
                                label="Open in a tab"
                                hint="Use this if importing closes the popup"
                                onClick={() =>
                                    chrome.tabs.create({
                                        url: chrome.runtime.getURL(
                                            "index.html",
                                        ),
                                    })
                                }
                            />
                            <input
                                ref={fileRef}
                                type="file"
                                accept="application/json"
                                className="hidden"
                                onChange={(e) => {
                                    setPendingFile(e.target.files?.[0] || null);
                                    e.target.value = "";
                                }}
                            />
                        </Group>
                        <Group title="Danger zone">
                            <Row
                                icon={Trash2}
                                label="Erase vault"
                                hint="Deletes all logins from this device"
                                danger
                                onClick={() => setEraseOpen(true)}
                            />
                        </Group>
                        <Group title="Developer">
                            <Row
                                label="Icon test"
                                hint="See which icon address work in your browser"
                                onClick={() => nav.push("/icon-lab")}
                                right={
                                    <ChevronRight
                                        size={16}
                                        className="text-muted"
                                    />
                                }
                            />
                        </Group>
                    </>
                )}
                <p className="pb-2 text-center text-xs text-muted">
                    Version {chrome.runtime.getManifest().version}. Your data is
                    encrypted and stays on this device.
                </p>
            </main>
            <ConfirmDialog
                open={Boolean(pendingFile)}
                title="Replace your vault?' message='Importing replcase your current vault with teh backup. You will unlock it with the backup's master password."
                confirmLabel="Import"
                danger
                onConfirm={handleImport}
                onCancle={() => setPendingFile(null)}
            />
            <ConfirmDialog
                open={eraseOpen}
                title="Erase vault?"
                message="All saved logins will be permanently deleted from this device. Export a backup first if you might need them."
                confirmLabel="Erase everything"
                danger
                onConfirm={handleErase}
                onCancle={() => setEraseOpen(false)}
            />
            <ConfirmDialog
                open={clearNeverOpen}
                title="Clear the never-save list?"
                message="We will offer to save logins on these sites again."
                confirmLabel="Clear"
                onConfirm={async () => {
                    await update({ neverSaveSites: [] });
                    setClearNeverOpen(false);
                    toast("List cleared");
                }}
                onCancle={() => setClearNeverOpen(false)}
            />
        </div>
    );
}
