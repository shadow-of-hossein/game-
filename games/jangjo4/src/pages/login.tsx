import React from "react";
import { Link } from "react-router";
import { useAuth } from "../helpers/useAuth";
import { OAuthLoginButton } from "../components/OAuthLoginButton";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authState, logout } = useAuth();
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.seal}>✥</div>
        <small>جنگجو ۴ · دروازهٔ پادشاهی</small>
        <h1>ورود به فرمانروایی</h1>
        {authState.type === "loading" ? (
          <p>در حال بررسی هویت...</p>
        ) : authState.type === "authenticated" ? (
          <>
            <p>خوش آمدی، {authState.user.displayName || authState.user.email}</p>
            <Link className={styles.primary} to="/">ورود به بازی ←</Link>
            <button className={styles.secondary} onClick={() => void logout()}>خروج از حساب</button>
          </>
        ) : (
          <>
            <p>برای ساخت اتاق آنلاین، پیوستن به دوستان و ذخیرهٔ پیشرفت، وارد حساب شو.</p>
            <OAuthLoginButton provider="google" className={styles.google}>
              <span className={styles.googleMark}>G</span>
              <span>ورود با حساب Google</span>
            </OAuthLoginButton>
          </>
        )}
        <Link className={styles.back} to="/">بازگشت به صفحهٔ اصلی</Link>
      </section>
    </main>
  );
}