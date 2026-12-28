import { Link } from "react-router-dom";
import { siteCopy } from "../lib/data";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="brand brand-invert" to="/" aria-label={`${siteCopy.brand.name} 首页`}>
            <LogoMark size={30} />
            <span className="brand-name">霁川精密传动</span>
          </Link>
          <p className="footer-tagline">{siteCopy.brand.tagline}</p>
          <p className="footer-meta">商务联系：{siteCopy.brand.email}</p>
          <p className="footer-meta">{siteCopy.brand.responsePromise}</p>
        </div>
        {siteCopy.footer.columns.map((column) => (
          <div className="footer-column" key={column.title}>
            <p className="footer-title">{column.title}</p>
            <ul className="footer-list">
              {column.links.map((link) => (
                <li key={link.path}><Link className="footer-link" to={link.path}>{link.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container footer-bottom">
        <p className="footer-note">{siteCopy.footer.note}</p>
        <p className="footer-note">© 2026 霁川精密传动（虚构品牌） · 合成评测素材</p>
      </div>
    </footer>
  );
}
