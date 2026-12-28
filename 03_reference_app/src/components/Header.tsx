import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { siteCopy } from "../lib/data";
import { COMPARE_LIMIT } from "../lib/compare";
import { useStore } from "../state/StoreContext";
import { LogoMark } from "./Logo";
import { IconClose, IconMenu } from "./Icons";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { compareIds, inquiryItems } = useStore();
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" aria-label={`${siteCopy.brand.name} 首页`}>
          <LogoMark size={32} />
          <span className="brand-text">
            <span className="brand-name">霁川精密传动</span>
            <span className="brand-sub">{siteCopy.brand.englishName}</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="主导航">
          {siteCopy.nav.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === "/"} className={({ isActive }) => "nav-link" + (isActive ? " is-active" : "")}>{item.label}</NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="pill" to="/compare" data-testid="compare-badge" aria-label={`机型对照，已选 ${compareIds.length} 款，最多 ${COMPARE_LIMIT} 款`}>
            对照 <span className="pill-count">{compareIds.length}/{COMPARE_LIMIT}</span>
          </Link>
          <Link className="pill pill-accent" to="/inquiry" data-testid="inquiry-badge" aria-label={`询价单，已加入 ${inquiryItems.length} 款机型`}>
            询价 <span className="pill-count">{inquiryItems.length}</span>
          </Link>
          <button ref={toggleRef} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"} onClick={() => setMenuOpen((value) => !value)} data-testid="menu-toggle">
            {menuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-menu" className="mobile-nav" aria-label="移动端导航">
          {siteCopy.nav.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === "/"} onClick={closeMenu} className={({ isActive }) => "nav-link mobile-link" + (isActive ? " is-active" : "")}>{item.label}</NavLink>
          ))}
          <Link className="nav-link mobile-link" to="/compare" onClick={closeMenu}>机型对照 <span className="pill-count">{compareIds.length}/{COMPARE_LIMIT}</span></Link>
          <Link className="nav-link mobile-link" to="/inquiry" onClick={closeMenu}>询价单 <span className="pill-count">{inquiryItems.length}</span></Link>
        </nav>
      )}
    </header>
  );
}
