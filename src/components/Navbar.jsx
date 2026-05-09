import { Link, useLocation, useNavigate } from "react-router-dom";
import UiButton from "./ui/UiButton";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, logout } = useAuth();

  const navItems = [
    { path: "/", label: "Dashboard", icon: "🎮" },
    { path: "/devices", label: "Devices", icon: "🕹️" },
    { path: "/sessions", label: "Sessions", icon: "⏱️" },
    { path: "/pricing", label: "Pricing", icon: "💎", admin: true },
    { path: "/users", label: "Users", icon: "👥", admin: true },
    { path: "/logs", label: "Logs", icon: "📜", admin: true },
  ];

  const linkClass = (path) => `nav-link ${location.pathname === path ? "active" : ""}`.trim();

  return (
    <nav className="top-nav glass-card flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="font-gaming brand-title">
          <span className="brand-hero">HERO</span>
          <span className="brand-sub">PLAYSTATION CAFE</span>
        </h1>
        <p className="text-sm text-slate-300">Elite Gaming Hub</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {navItems
          .filter((item) => !item.admin || role === "admin")
          .map((item) => (
            <Link key={item.path} to={item.path} className={linkClass(item.path)}>
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}

        <UiButton
          variant="danger"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          Logout
        </UiButton>
      </div>
    </nav>
  );
}