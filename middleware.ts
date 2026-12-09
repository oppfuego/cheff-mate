import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_HINT_COOKIE = "auth_hint";
const ACCESS_COOKIE = process.env.ACCESS_COOKIE_NAME || "access_token";
const REFRESH_COOKIE = process.env.REFRESH_COOKIE_NAME || "refresh_token";

// Sessions created before the auth_hint cookie existed don't have it yet.
// Without it the browser would treat a logged-in user as anonymous.
function withAuthHint(request: NextRequest, response: NextResponse): NextResponse {
    const hasSession = request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE);
    if (hasSession && !request.cookies.has(AUTH_HINT_COOKIE)) {
        response.cookies.set(AUTH_HINT_COOKIE, "1", {
            path: "/",
            maxAge: 60 * 60 * 24 * 30,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
        });
    }
    return response;
}

export async function middleware(request: NextRequest) {
    const hostname = request.headers.get("host") || "";
    const pathname = request.nextUrl.pathname;
    
    // Skip middleware for API routes, static files, and Next.js internals
    if (
        pathname.startsWith("/api") ||
        pathname.startsWith("/_next") ||
        pathname.startsWith("/favicon.ico") ||
        pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/)
    ) {
        return NextResponse.next();
    }
    
    // If on cheffmate.co.uk, check if visitor is from Norway
    if (hostname === "cheffmate.co.uk" || hostname.includes("cheffmate.co.uk")) {
        // Method 1: Check Vercel's IP country header (preferred - instant, no API calls)
        const country = request.headers.get("x-vercel-ip-country");
        const isNorwegian = country === "NO";
        
        // Method 2: Fallback to Accept-Language header if country header not available
        const acceptLanguage = request.headers.get("accept-language") || "";
        const isNorwegianLanguage = /^(no|nb|nn)/i.test(acceptLanguage);
        
        if (isNorwegian || isNorwegianLanguage) {
            const url = new URL(pathname, "https://cheffmate.org");
            url.search = request.nextUrl.search;
            url.hash = request.nextUrl.hash;
            return NextResponse.redirect(url);
        }
    }
    
    // If on cheffmate.org, force Norwegian language and NOK currency
    if (hostname === "cheffmate.org" || hostname.includes("cheffmate.org")) {
        const response = NextResponse.next();
        // Set cookies for language and currency
        response.cookies.set("lang", "no", { 
            path: "/", 
            maxAge: 60 * 60 * 24 * 365, // 1 year
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });
        response.cookies.set("currency", "NOK", { 
            path: "/", 
            maxAge: 60 * 60 * 24 * 365, // 1 year
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });
        return withAuthHint(request, response);
    }
    
    return withAuthHint(request, NextResponse.next());
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - files with extensions (images, fonts, etc.)
         */
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)",
    ],
};
