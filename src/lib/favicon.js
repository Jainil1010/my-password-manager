import { hostFromSite } from "./items";

const isLocalHost = (host) =>
    host === "localhost" ||
    !host.includes(".") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host);

function browserFaviconUrl(host, size) {
    const url = new URL(chrome.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", `https://${host}/`);
    url.searchParams.set("size", String(size));
    return url.toString();
}

export function faviconUrl(site, source, size = 32) {
    const host = hostFromSite(site);
    if (!host || source === "off" || isLocalHost(host)) return null;

    if (source === "online")
        return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
    return browserFaviconUrl(host, size);
}

function pixelsOf(img) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 16;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 16, 16);
    return ctx.getImageData(0, 0, 16, 16).data;
}

function similar(a, b) {
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]);
    return diff / a.length < 4;
}

function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
    });
}

const placeholders = new Map();

function placeholderPixels(size) {
    if (!placeholders.has(size)) {
        placeholders.set(
            size,
            loadImage(browserFaviconUrl("pm-unknown-site.invalid", size))
                .then(pixelsOf)
                .catch(() => null),
        );
    }
    return placeholders.get(size);
}

export async function isPlaceholderFavicon(img, source, size) {
    if (source !== "browser") return false;
    try {
        const known = await placeholderPixels(size);
        if (!known) return false;
        return similar(pixelsOf(img), known);
    } catch {
        return false;
    }
}
