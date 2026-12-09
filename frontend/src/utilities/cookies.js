export const COOKIE_PREFIX = "playground_cookie_";

export const getCookies = () => {
    if (!document.cookie) {
        return [];
    }

    return document.cookie
        .split(";")
        .map((cookie) => {
            const separator = cookie.indexOf("=");

            if (separator === -1) {
                return null;
            }

            const name = cookie
                .slice(0, separator)
                .trim();

            const value = cookie.slice(separator + 1);

            if (!name.startsWith(COOKIE_PREFIX)) {
                return null;
            }

            return {
                name: decodeURIComponent(
                    name.slice(COOKIE_PREFIX.length)
                ),
                value: decodeURIComponent(value),
            };
        })
        .filter(Boolean);
};

export const getCookie = (name) => {
    const cookie = getCookies().find(
        (item) => item.name === name
    );

    return cookie?.value ?? null;
};

export const setCookie = (
    name,
    value,
    {
        maxAge = null,
        sameSite = "Lax",
        secure = false,
    } = {}
) => {
    if (!name.trim()) {
        throw new Error("Cookie name is required.");
    }

    if (!["Lax", "Strict", "None"].includes(sameSite)) {
        throw new Error("Invalid SameSite value.");
    }

    if (sameSite === "None" && !secure) {
        throw new Error(
            "SameSite=None requires the Secure attribute."
        );
    }

    const cookieName =
        COOKIE_PREFIX + encodeURIComponent(name);

    let cookie = [
        `${cookieName}=${encodeURIComponent(value)}`,
        "Path=/",
        `SameSite=${sameSite}`,
    ];

    if (maxAge !== null) {
        const seconds = Number(maxAge);

        if (!Number.isSafeInteger(seconds) || seconds <= 0) {
            throw new Error(
                "Max-Age must be a positive integer."
            );
        }

        cookie.push(`Max-Age=${seconds}`);
    }

    if (secure) {
        cookie.push("Secure");
    }

    document.cookie = cookie.join("; ");

    // Verify that the browser accepted the cookie.
    if (getCookie(name) !== String(value)) {
        throw new Error(
            "The browser did not accept the cookie."
        );
    }
};

export const removeCookie = (name) => {
    const cookieName =
        COOKIE_PREFIX + encodeURIComponent(name);

    document.cookie = [
        `${cookieName}=`,
        "Path=/",
        "Max-Age=0",
        "SameSite=Lax",
    ].join("; ");

    if (getCookie(name) !== null) {
        throw new Error("Unable to delete the cookie.");
    }
};

export const clearCookies = () => {
    getCookies().forEach(({ name }) => {
        removeCookie(name);
    });
};