import { detectInlineTarget, explainInput, queryAllDeep } from "../lib/fields";

globalThis.pmDebug = () => {
    console.table(queryAllDeep("input").map(explainInput));
    const target = detectInlineTarget();
    console.log(
        "inline target:",
        target ? { kind: target.kind, field: target.field } : null,
    );
    console.log(
        "where:",
        window === window.top ? "top page" : "iframe",
        `${window.innerWidth}x${window.innerHeight}`,
    );
};
