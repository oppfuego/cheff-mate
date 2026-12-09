import { NextResponse } from "next/server";
import { ENV } from "../config/env";
import { AUTH_HINT_COOKIE } from "@/utils/authClient";

const isLocalhost = process.env.NODE_ENV !== "production";

export function attachAuthCookies(
    res: NextResponse,
    accessToken: string,
    refreshToken: string,
    refreshMaxAgeSec: number
) {
    res.cookies.set(ENV.ACCESS_COOKIE_NAME, accessToken, {
        httpOnly: true,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });

    res.cookies.set(ENV.REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: refreshMaxAgeSec,
    });

    // Readable by the browser on purpose: tells the client a session may exist
    res.cookies.set(AUTH_HINT_COOKIE, "1", {
        httpOnly: false,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: refreshMaxAgeSec,
    });
}

export function clearAuthCookies(res: NextResponse) {
    res.cookies.set(ENV.ACCESS_COOKIE_NAME, "", {
        httpOnly: true,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    res.cookies.set(ENV.REFRESH_COOKIE_NAME, "", {
        httpOnly: true,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    res.cookies.set(AUTH_HINT_COOKIE, "", {
        httpOnly: false,
        secure: !isLocalhost,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}
