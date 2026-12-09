"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {IUser, Nullable} from "@/types/user.types";
import { AUTH_CHANGED_EVENT, hasAuthHint, markAuthHintStale } from "@/utils/authClient";

export const UserContext = createContext<Nullable<IUser>>(null);

interface AuthState {
    /** true until the first check of the current session has finished */
    loading: boolean;
    refreshUser: () => Promise<void>;
}

const AuthStateContext = createContext<AuthState>({
    loading: false,
    refreshUser: async () => {},
});

export function useUser(): Nullable<IUser> {
    return useContext(UserContext);
}

export function useAuthState(): AuthState {
    return useContext(AuthStateContext);
}

async function fetchCurrentUser(): Promise<Nullable<IUser>> {
    const res = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
    if (res.ok) return (await res.json()).user ?? null;

    // Access token expired — try the refresh token once
    const r = await fetch("/api/auth/refresh", { method: "POST", credentials: "include", cache: "no-store" });
    if (r.ok) return (await r.json()).user ?? null;

    return null;
}

/**
 * The user is loaded in the browser, not during server rendering, so that pages
 * stay static. Visitors without a session cookie make no API calls at all.
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<Nullable<IUser>>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async (force: boolean) => {
        if (!force && !hasAuthHint()) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const current = await fetchCurrentUser();
            if (!current && hasAuthHint()) markAuthHintStale();
            setUser(current);
        } catch (e) {
            console.error("UserProvider: failed to load user", e);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    const refreshUser = useCallback(() => load(true), [load]);

    useEffect(() => {
        load(false);
        const onAuthChanged = () => { load(true); };
        window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
        return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    }, [load]);

    const authState = useMemo(() => ({ loading, refreshUser }), [loading, refreshUser]);

    return (
        <AuthStateContext.Provider value={authState}>
            <UserContext.Provider value={user}>{children}</UserContext.Provider>
        </AuthStateContext.Provider>
    );
}
