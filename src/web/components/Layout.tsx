import { Fragment, type ReactNode } from "react";
import { PLANT } from "../../shared/plant.ts";
import { links } from "../lib/router.ts";

export interface Crumb {
  label: string;
  href?: string;
}

/** App shell: navy sidebar, a top bar with breadcrumbs, and the page content. */
export function Layout({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <a href={links.batches()} className="brand">
          <span className="brand-mark">B</span>
          Batchy
        </a>
        <nav className="nav">
          <a href={links.batches()} className="active">
            Batches
          </a>
        </nav>
        <div className="sidebar-footer">{PLANT.name}</div>
      </aside>

      <div className="content">
        <header className="topbar">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="sep">/</span>}
                {c.href ? <a href={c.href}>{c.label}</a> : <span className="current">{c.label}</span>}
              </Fragment>
            ))}
          </nav>
          <span className="timezone">Times in plant time ({PLANT.timeZone})</span>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
