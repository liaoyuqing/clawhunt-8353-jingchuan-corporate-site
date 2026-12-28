import { Link } from "react-router-dom";
import { siteCopy } from "../lib/data";

export function NotFoundPage() {
  return (
    <div className="container page-body">
      <div className="empty-state card not-found" data-testid="not-found">
        <p className="eyebrow">404</p>
        <h1 className="page-title">{siteCopy.notFound.title}</h1>
        <p className="muted">{siteCopy.notFound.body}</p>
        <Link className="btn btn-primary" to={siteCopy.notFound.action.path}>{siteCopy.notFound.action.label}</Link>
      </div>
    </div>
  );
}
