import { useEffect } from 'react';
import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const links = [
    { path: "/", label: "Home" },
    { path: "/dashboard", label: "Dashboard" },
    { path: "/add", label: "Add Donation" },
    { path: "/pickup", label: "Pickup" },
    { path: "/distribution", label: "Distribution" },
    { path: "/reports", label: "Reports" },
  ];

  return (
    <nav className="topbar" aria-label="Main">
      <div>
        <Link className="brand" to="/">
          <svg viewBox="0 0 40 40" width="40" aria-hidden="true"><rect width="40" height="40" rx="13" fill="#154e40"/><path fill="#d9fa86" d="M9 21h22a11 11 0 0 1-22 0M20 19Q19 8 31 8q0 11-11 11M18 19Q9 19 9 11q9 0 9 8"/></svg>
          FWMS
        </Link>
        <Link className="reports-link" to="/reports" aria-current={location.pathname === "/reports" ? "page" : undefined}>Reports ↗</Link>
        <div className="mobile-tabs">
          {[
            ["/","Home","M3 10l9-7 9 7v11h-6v-7H9v7H3z"],
            ["/dashboard","Track","M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z"],
            ["/add","Add","M12 4v16M4 12h16"],
            ["/pickup","Pickup","M2 17V6h12v11H8M14 10h4l4 4v3h-2M14 17h2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0"],
            ["/distribution","Deliver","M3 7l9-4 9 4v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5"]
          ].map(([path,label,icon]) => (
            <Link key={path} to={path} aria-current={location.pathname === path ? "page" : undefined}>
              <svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg>
              {label}
            </Link>
          ))}
        </div>
        <div className="routes">
          {links.map(({path,label}) => (
            <Link key={path} to={path} aria-current={location.pathname === path ? "page" : undefined}>{label}</Link>
          ))}
        </div>
        <Link className="admin-entry" to="/admin" aria-current={location.pathname === "/admin" ? "page" : undefined}>Admin</Link>
      </div>
    </nav>
  );
}

export default Navbar;
