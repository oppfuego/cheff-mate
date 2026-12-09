import type { Metadata } from "next";
import type { MetaSchema } from "@/components/constructor/page-render/types";
import {COMPANY_NAME} from "@/resources/constants";

export async function absoluteUrl(path: string): Promise<string> {
    const envBase = process.env.NEXT_PUBLIC_FRONTEND_URL;
    if (envBase) return path.startsWith("http") ? path : `${envBase}${path}`;

    // No request headers here: reading them would make every page render on
    // the server per request. A relative path is resolved by Next against
    // metadataBase (on Vercel it defaults to the production domain).
    return path;
}

export async function metadataFromSchema(meta: MetaSchema, lang?: "en" | "no"): Promise<Metadata> {
    const title = meta.ogTitle ?? meta.title;
    const description = meta.ogDescription ?? meta.description ?? "";

    const ogImagePath =
        typeof meta.ogImage === "string"
            ? meta.ogImage
            : `/api/og` +
            `?title=${encodeURIComponent(meta.ogImage?.title ?? title)}` +
            `&desc=${encodeURIComponent(meta.ogImage?.description ?? description)}` +
            `&bg=${encodeURIComponent(meta.ogImage?.bg ?? "#ffffff")}` +
            `&color=${encodeURIComponent(meta.ogImage?.color ?? "#000000")}`;

    const [canonicalAbs, ogImageAbs] = await Promise.all([
        absoluteUrl(meta.canonical ?? "/"),
        absoluteUrl(ogImagePath),
    ]);

    const locale = lang === "no" ? "no_NO" : "en_US";
    const alternateLocale = lang === "no" ? "en_US" : "no_NO";

    return {
        title: meta.title,
        description: meta.description,
        keywords: meta.keywords,
        alternates: {
            canonical: canonicalAbs,
            languages: {
                "en": canonicalAbs,
                "no": canonicalAbs,
            },
        },
        openGraph: {
            title,
            description,
            url: canonicalAbs,
            siteName: COMPANY_NAME,
            type: "website",
            locale,
            alternateLocale: [alternateLocale],
            images: [
                {
                    url: ogImageAbs,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImageAbs],
        },
        robots: { index: true, follow: true },
    };
}
