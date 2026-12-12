import { hostFromSite } from "./items";
import { getSubdomain } from "tldts";

const isPrivateHost = (host) =>
    host === "localhost" ||
    !host.includes(".") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host) ||
    host.endsWith(".local");

function parseUrl(value) {
    try {
        return new URL(
            /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`,
        );
    } catch {
        return null;
    }
}

export function browserFaviconUrl(pageUrl, size) {
    const url = new URL(chrome.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", pageUrl);
    url.searchParams.set("size", String(size));
    return url.toString();
}

function pageGuesses(site, host, origin) {
    const pages = [];
    const add = (page) => {
        if (page && !pages.includes(page)) pages.push(page);
    };
    add(origin);
    const typed = parseUrl(site);
    if (isPrivateHost(host)) {
        const hostWithPort = typed?.host || host;
        add(`http://${hostWithPort}/`);
        add(`https://${hostWithPort}/`);
        return pages;
    }
    const hasSubdomain = Boolean(getSubdomain(host));
    if (!hasSubdomain) add(`https://www.${host}/`);
    if (typed) add(`${typed.origin}/`);
    add(`https://${host}/`);
    return pages;
}

export function faviconCandidates(site, source, size, origin) {
    if (source === "off") return [];
    const host = hostFromSite(site);
    if (!host) return [];
    if (source === "online") {
        if (isPrivateHost(host)) return [];
        return [
            `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`,
        ];
    }
    return pageGuesses(site, host, origin).map((page) =>
        browserFaviconUrl(page, size),
    );
}

export function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
    });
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

const placeholders = new Map();

function placeholderPixels(size) {
    if (!placeholders.has(size)) {
        placeholders.set(
            size,
            loadImage(
                browserFaviconUrl("https://pm-unknown-site.invalid/", size),
            )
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
