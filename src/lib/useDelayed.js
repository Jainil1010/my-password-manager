import { useEffect, useState } from "react";

export function useDelayed(active, ms = 150) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (!active) {
            setShow(false);
            return;
        }
        const timer = setTimeout(() => setShow(true), ms);
        return () => clearTimeout(timer);
    }, [active, ms]);
    return show;
}
