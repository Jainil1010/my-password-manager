const USER_HINT =
    /user|usuario|utilisateur|identifiant|benutzer|nutzer|e-?mail|correo|courriel|login|log-?in|identifier|account|konto|compte|cuenta|phone|mobile|tel[eé]fono|member|customer|employee|student|enrol|roll\s?(no|number)|registration|contact/i;
const NEGATIVE_HINT =
    /search|query|coupon|promo|newsletter|subscribe|comment|message|first\s?name|last\s?name|full\s?name|company|address|city|zip|postal|otp|one[- ]?time|verification|captcha|card|cvv|amount|quantity|qty/i;
const LOGIN_URL_HINT =
    /login|log-in|signin|sign-in|sign_in|auth|account|sso|identity|session/i;
const SIGNUP_URL_HINT =
    /sign-?up|register|registration|join|create-?account|new-?account|enroll/i;
const LOGIN_FORM_HINT = /login|log-in|signin|sign-in|auth|session|credential/i;
const LOGIN_BUTTON =
    /sign\s?in|log\s?in|login|continue|next|submit|verify|proceed/i;
const OTHER_BUTTON =
    /subscribe|newsletter|sign\s?up|join|get\s?started|search|register|create/i;

const PASSIVE_THRESHOLD = 6;
const ACTIVE_THRESHOLD = 3;

const POLL_MS = 300;
const MAX_WAIT_MS = 120000;

export function isVisible(el) {
    const style = window.getComputedStyle(el);
    if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.opacity === "0"
    )
        return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const x = rect.left + window.scrollX;
    const y = rect.top + window.scrollY;
    if (x + rect.width < 0 || y + rect.height < 0) return false;
    return true;
}

export function queryAllDeep(selector, root = document) {
    const found = [...root.querySelectorAll(selector)];
    for (const el of root.querySelectorAll("*")) {
        if (el.shadowRoot) found.push(...queryAllDeep(selector, el.shadowRoot));
    }
    return found;
}

const autocompleteTokens = (el) =>
    (el.getAttribute("autocomplete") || "").toLowerCase().split(/\s+/);

function labelText(el) {
    const parts = [
        el.name,
        el.id,
        el.placeholder,
        el.title,
        el.getAttribute("aria-label"),
    ];
    for (const label of el.labels || []) parts.push(label.textContent);
    const labelledBy = el.getAttribute("aria-labelledby");
    if (labelledBy) {
        const root = el.getRootNode();
        for (const id of labelledBy.split(/\s+/))
            parts.push(root.getElementById?.(id)?.textContent);
    }
    return parts.filter(Boolean).join(" ").slice(0, 300);
}

function looksLikeSearch(el) {
    return (
        el.type === "search" ||
        el.name === "q" ||
        el.getAttribute("role") === "searchbox" ||
        Boolean(el.closest('[role="search"]')) ||
        /search|query/i.test(labelText(el))
    );
}

function isUsable(el) {
    return (
        ["text", "email", "tel"].includes(el.type) &&
        isVisible(el) &&
        !el.disabled &&
        !el.readOnly &&
        !looksLikeSearch(el)
    );
}

const buttonText = (b) =>
    `${b.textContent || ""} ${b.value || ""} ${b.getAttribute("aria-label") || ""}`;

function usernameScore(el) {
    const text = labelText(el);
    let score = 0;

    if (autocompleteTokens(el).includes("username")) score += 5;
    if (el.type === "email") score += 2;
    if (USER_HINT.test(text)) score += 3;
    if (LOGIN_URL_HINT.test(`${location.hostname}${location.pathname}`))
        score += 2;
    if (NEGATIVE_HINT.test(text)) score -= 6;

    const form =
        el.form || el.closest('form, [role="form"], [role="dialog"], dialog');
    if (form) {
        const meta = `${form.id} ${typeof form.className === "string" ? form.className : ""} ${form.getAttribute("action") || ""}`;
        if (LOGIN_FORM_HINT.test(meta)) score += 2;
        if ([...form.querySelectorAll("input")].filter(isUsable).length === 1)
            score += 1;

        const buttons = [
            ...form.querySelectorAll(
                'button, input[type="submit"], input[type="button"], [role="button"]',
            ),
        ]
            .filter(isVisible)
            .map(buttonText);
        if (buttons.some((t) => LOGIN_BUTTON.test(t))) score += 2;
        if (buttons.some((t) => OTHER_BUTTON.test(t))) score -= 4;
    }

    return score;
}

export function explainInput(el) {
    return {
        type: el.type,
        name: el.name,
        id: el.id,
        autocomplete: el.getAttribute("autocomplete") || "",
        label: labelText(el).slice(0, 60),
        visible: isVisible(el),
        usable: isUsable(el),
        search: looksLikeSearch(el),
        score: usernameScore(el),
    };
}

export function findPasswordField() {
    return (
        queryAllDeep('input[type="password"]').find(
            (el) => isVisible(el) && !el.disabled,
        ) || null
    );
}

export function findUsernameField(pwField, { passive = false } = {}) {
    if (pwField) {
        const scope = pwField.form || pwField.getRootNode();
        const before = [...scope.querySelectorAll("input")].filter(
            (el) =>
                isUsable(el) &&
                (el.compareDocumentPosition(pwField) &
                    Node.DOCUMENT_POSITION_FOLLOWING) !==
                    0,
        );
        const ranked = before
            .map((el, index) => ({ el, index, score: usernameScore(el) }))
            .sort((a, b) => b.score - a.score || b.index - a.index);
        return ranked[0]?.el || null;
    }
    const threshold = passive ? PASSIVE_THRESHOLD : ACTIVE_THRESHOLD;
    const best = queryAllDeep("input")
        .filter(isUsable)
        .map((el) => ({ el, score: usernameScore(el) }))
        .sort((a, b) => b.score - a.score)[0];
    return best && best.score >= threshold ? best.el : null;
}

export function findNewPasswordFields() {
    const all = queryAllDeep('input[type="password"]').filter(
        (el) => isVisible(el) && !el.disabled,
    );
    const explicit = all.filter((el) =>
        autocompleteTokens(el).includes("new-password"),
    );
    if (explicit.length > 0) return explicit;
    const notCurrent = all.filter(
        (el) => !autocompleteTokens(el).includes("current-password"),
    );
    if (notCurrent.length === 3) return notCurrent.slice(1);
    if (notCurrent.length >= 2) return notCurrent;
    if (
        notCurrent.length === 1 &&
        SIGNUP_URL_HINT.test(`${location.hostname}${location.pathname}`)
    ) {
        return notCurrent;
    }
    return [];
}

export function detectInlineTarget() {
    const newFields = findNewPasswordFields();
    if (newFields.length > 0)
        return { kind: "signup", field: newFields[0], newFields };

    const pw = findPasswordField();
    const user = findUsernameField(pw, { passive: true });
    const field = user || pw;
    return field ? { kind: "login", field } : null;
}

export function setFieldValue(input, value) {
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
    ).set;
    setter.call(input, value);
    input.dispatchEvent(
        new InputEvent("input", {
            bubbles: true,
            composed: true,
            inputType: "insertText",
            data: value,
        }),
    );
    input.dispatchEvent(new Event("change", { bubbles: true }));
}

let fillTimer = null;
function stopWatching() {
    if (fillTimer) clearInterval(fillTimer);
    fillTimer = null;
}

export function fillCredentials(username, password) {
    const doneUsernames = new WeakSet();
    const attempt = () => {
        const pwField = findPasswordField();
        const userField = findUsernameField(pwField);
        let filledUser = false;
        if (userField && username && !doneUsernames.has(userField)) {
            setFieldValue(userField, username);
            doneUsernames.add(userField);
            filledUser = true;
        }
        if (pwField) {
            setFieldValue(pwField, password);
            return {
                done: true,
                pwField,
                filled: userField ? "both" : "password",
            };
        }
        return { done: false, filled: filledUser ? "username" : null };
    };
    stopWatching();
    const first = attempt();
    if (first.done) return { ok: true, filled: first.filled };

    const startedAt = Date.now();
    fillTimer = setInterval(() => {
        const next = attempt();
        if (next.done) {
            stopWatching();
            setTimeout(() => {
                if (next.pwField.isConnected && next.pwField.value !== password)
                    setFieldValue(next.pwField, password);
            }, 400);
        } else if (Date.now() - startedAt > MAX_WAIT_MS) {
            stopWatching();
        }
    }, POLL_MS);

    return { ok: true, waiting: true, filled: first.filled || "nothing" };
}
