"use client";
import React, { FC, useEffect } from "react";
import { useAuthState, useUser } from "@/context/UserContext";
import { useRouter, usePathname } from "next/navigation";
import { ProtectedRouteProps } from "@/components/utils/protected-route/types";
import { authRoutes } from "./authRoutes";
import { disallowedRoutes } from "./authRoutes";


const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
    const user = useUser();
    const { loading } = useAuthState();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // The user is loaded in the browser — wait for it before redirecting
        if (loading) return;
        if (authRoutes.includes(pathname) && !user) {
            router.replace("/sign-in");
        }
        if (disallowedRoutes.includes(pathname) && user) {
            router.replace("/dashboard");
        }
    }, [user, loading, router, pathname]);

    if (loading) return authRoutes.includes(pathname) ? null : <>{children}</>;
    if (authRoutes.includes(pathname) && !user) return null;
    if (disallowedRoutes.includes(pathname) && user) return null;

    return <>{children}</>;
};

export default ProtectedRoute;