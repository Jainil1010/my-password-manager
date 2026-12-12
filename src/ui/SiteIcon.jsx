import { useEffect, useRef, useState } from "react";
import { faviconCandidates, isPlaceholderFavicon } from "../lib/favicon";
import { useSettings } from "../state/SettingsContext";
import Avatar from "./Avatar";

export default function SiteIcon({ site, name, size = 40, origin }) {
    const { settings } = useSettings();
    const requestSize = size >= 48 ? 64 : 32;
    const candidates = faviconCandidates(
        site,
        settings.favicons,
        requestSize,
        origin,
    );

    return (
        <IconStack
            key={`${settings.favicons}|${requestSize}|${candidates.join("|")}`}
            name={name}
            size={size}
            candidates={candidates}
            source={settings.favicons}
            requestSize={requestSize}
        />
    );
}

function IconStack({ name, size, candidates, source, requestSize }) {
    const [index, setIndex] = useState(0);
    const [ready, setReady] = useState(false);
    const judging = useRef(null);
    const imgRef = useRef(null);
    const src = candidates[index];

    const tryNextAddress = (forSrc) => {
        if (judging.current === forSrc) return;
        judging.current = forSrc;
        setReady(false);
        setIndex((i) => i + 1);
    };

    async function judge(img, forSrc) {
        if (judging.current === forSrc) return;
        judging.current = forSrc;
        if (!img.naturalWidth) {
            setReady(false);
            setIndex((i) => i + 1);
            return;
        }
        const placeholder = await isPlaceholderFavicon(
            img,
            source,
            requestSize,
        );
        if (placeholder) {
            setReady(false);
            setIndex((i) => i + 1);
        } else {
            setReady(true);
        }
    }

    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) judge(img, src);
    }, [src]);

    return (
        <div
            className="relative shrink-0"
            style={{ width: size, height: size }}>
            <Avatar name={name} size={size} />
            {src && (
                <div
                    className={`absolute inset-0 grid place-items-center rounded-xl border border-line bg-white transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}>
                    <img
                        key={src}
                        src={src}
                        ref={imgRef}
                        alt=""
                        width={Math.round(size * 0.6)}
                        height={Math.round(size * 0.6)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        onLoad={(e) => judge(e.currentTarget, src)}
                        onError={() => tryNextAddress(src)}
                    />
                </div>
            )}
        </div>
    );
}
