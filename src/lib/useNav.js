import { flushSync } from "react-dom";
import { useNavigate } from "react-router";

function transition(direction, update) {
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!document.startViewTransition || reduceMotion) {
        update();
        return;
    }
    const root = document.documentElement;
    root.dataset.nav = direction;
    const run = document.startViewTransition(() => {
        flushSync(update);
    });
    run.finished
        .catch(() => {})
        .finally(() => {
            delete root.dataset.nav;
        });
}

export function useNav() {
    const navigate = useNavigate();
    return {
        push: (to, options) =>
            transition("forward", () => navigate(to, options)),
        replace: (to) =>
            transition("fade", () => navigate(to, { replace: true })),
        back: () => transition("back", () => navigate(-1)),
    };
}
