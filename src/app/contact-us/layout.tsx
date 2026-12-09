import type { Metadata } from "next";
import { Suspense } from "react";
import { generateMetadataForPage } from "@/utils/metadata";

export async function generateMetadata(): Promise<Metadata> {
    return await generateMetadataForPage("contactUs");
}

export default function Layout({
    children,
}: {
    children: React.ReactNode;
}) {
    // The page reads the query string; Suspense lets the shell stay static
    return <Suspense fallback={null}>{children}</Suspense>;
}
