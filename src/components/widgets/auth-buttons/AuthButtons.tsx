import React from "react";
import {useAuthState, useUser} from "@/context/UserContext";
import ButtonUI from "@/components/ui/button/ButtonUI";
import Link from "next/link";
import styles from "./AuthButtons.module.scss";
import {FaUser} from "react-icons/fa";
import {GrMoney} from "react-icons/gr";
import { useI18n } from "@/context/i18nContext";
import { getTranslations } from "@/resources/translations";

const AuthButtons: React.FC = () => {
    const user = useUser();
    const { lang } = useI18n();
    const t = getTranslations(lang);
    const { loading } = useAuthState();

    // Avoid flashing "Sign in" to a logged-in user while the session is checked
    if (loading) return null;

    if (user) {
        return (
            <div className={styles.userCompact}>
                <Link href="/profile" className={styles.userButton}>
                    <div className={styles.balance}>
                        <GrMoney className={styles.iconMoney} />
                        <span>{user?.tokens ?? 0}</span>
                    </div>
                    <FaUser className={styles.iconUser} />
                </Link>
            </div>

        )
        ;
    }

    return (
        <div className={styles.nonAuthedButtons}>
            <Link href="/sign-in">
                <ButtonUI
                    variant="plain"
                    text={t.auth.signIn}
                    shape="default"
                    hoverColor="none"
                    hoverEffect="none"
                    fullWidth
                    textColor="secondary"
                />
            </Link>
            <Link href="/sign-up">
                <ButtonUI
                    text={t.auth.signUp}
                    shape="default"
                    color="primary"
                    hoverEffect="none"
                    fullWidth
                    textColor="quaternary"
                    hoverColor="primary"

                />
            </Link>
        </div>
    );
};

export default AuthButtons;
