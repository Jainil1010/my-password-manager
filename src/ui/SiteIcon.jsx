import { useEffect, useState } from "react";
import { faviconUrl, isPlaceholderFavicon } from "../lib/favicon";
import { useSettings } from "../state/SettingsContext";
import Avatar from "./Avatar";

export default function SiteIcon({ site, name, size = 40 }) {
    const { settings } = useSettings();
    const requestSize = size >= 48 ? 64 : 32;
    const src = faviconUrl(site, settings.favicons, requestSize);
    const [state, setState] = useState("loading");

    useEffect(() => {
        setState("loading");
    }, [src]);

    return (
        <div
            className="relative shrink-0"
            style={{ width: size, height: size }}>
            <Avatar name={name} size={size} />
            {src && state !== "failed" && (
                <div
                    className={`absolute inset-0 grid place-items-center rounded-xl border border-line bg-white transition-opacity duration-200 ${state === "ready" ? "opacity-100" : "opacity-0"}`}>
                    <img
                        src={src}
                        alt=""
                        width={Math.round(size * 0.6)}
                        height={Math.round(size * 0.6)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        onLoad={async (e) => {
                            const placeholder = await isPlaceholderFavicon(
                                e.currentTarget,
                                settings.favicons,
                                requestSize,
                            );
                            setState(placeholder ? "failed" : "ready");
                        }}
                        onError={() => setState("failed")}
                    />
                </div>
            )}
        </div>
    );
}
