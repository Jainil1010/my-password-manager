import { useState } from "react";
import {
    browserFaviconUrl,
    faviconCandidates,
    isPlaceholderFavicon,
    loadImage,
} from "../lib/favicon";
import ScreenHeader from "../ui/ScreenHeader";
import Input from "../ui/Input";
import Button from "../ui/Button";

async function check(row) {
    try {
        const img = await loadImage(row.src);
        if (row.kind === "reference")
            return {
                ...row,
                verdict:
                    "This is what Chrone returns for and address it does not know",
            };
        const placeholder = await isPlaceholderFavicon(img, row.source, 32);
        return {
            ...row,
            verdict: placeholder
                ? "Placeholder: the browser has no icon for this address"
                : "Real icon",
            ok: !placeholder,
        };
    } catch {
        return {
            ...row,
            verdict:
                'Could not load (missing "favicon" permission, or the extension was not reloaded)',
        };
    }
}

const pageOf = (src) => {
    try {
        return new URL(src).searchParams.get("pageUrl") || src;
    } catch {
        return src;
    }
};

export default function IconLabScreen() {
    const [site, setSite] = useState("google.com");
    const [rows, setRows] = useState(null);
    const [busy, setBusy] = useState(false);

    async function run(e) {
        e.preventDefault();
        setBusy(true);
        const value = site.trim();
        const list = [
            {
                kind: "reference",
                label: "Unknown address (reference)",
                src: browserFaviconUrl("https://pm-unknown-site.invalid/", 32),
                source: "browser",
            },
            ...faviconCandidates(value, "browser", 32).map((src) => ({
                kind: "browser",
                label: pageOf(src),
                src,
                source: "browser",
            })),
            ...faviconCandidates(value, "online", 32).map((src) => ({
                kind: "online",
                label: "Online Service",
                src,
                source: "online",
            })),
        ];
        setRows(await Promise.all(list.map(check)));
        setBusy(false);
    }

    return (
        <div className="flex h-full flex-col">
            <ScreenHeader title="Icon test" />
            <main className="flex-1 space-y-4 overflow-y-auto p-3">
                <p className="text-sm text-muted">
                    Type a website. We ask the borwser for its icon at each
                    address we would try. The first row is the reference: what
                    Chrome returns when it knows nothing.
                </p>
                <form onSubmit={run} className="flex items-end gap-2">
                    <div className="flex-1">
                        <Input
                            label="Website"
                            value={site}
                            onChange={(e) => setSite(e.target.value)}
                            placeholder="google.com"
                        />
                        <Button
                            type="submit"
                            variant="secondary"
                            loading={busy}
                            className="mb-0.5">
                            Test
                        </Button>
                    </div>
                </form>
                {rows && (
                    <ul className="space-y-2">
                        {rows.map((row) => (
                            <li
                                key={row.src}
                                className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2">
                                <img
                                    src={row.src}
                                    alt=""
                                    width={32}
                                    height={32}
                                    className="shrink-0 rounded bg-white p-0.5"
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-xs">
                                        {row.label}
                                    </p>
                                    <p
                                        className={`text-xs ${row.ok ? "text-success" : "text-danger"}`}>
                                        {row.verdict}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}
