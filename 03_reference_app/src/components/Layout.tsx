import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CompareBar } from "./CompareBar";
import { Toast } from "./Toast";

export function Layout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <Header />
      <main id="main-content" className="site-main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <CompareBar />
      <Toast />
    </>
  );
}
