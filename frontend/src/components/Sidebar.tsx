import { NavLink } from "react-router-dom";
import "./Sidebar.css";
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCircle,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ClipboardCheck,
  BookOpenCheck,
  FileText,
  ClipboardList,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  userRole: string;
  onLogout: () => void;
}

function Sidebar({
  collapsed,
  onToggle,
  userRole,
  onLogout,
}: SidebarProps) {
  const navigationItems = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["COMPANY_OWNER", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Employees",
    path: "/employees",
    icon: Users,
    roles: ["COMPANY_OWNER", "MANAGER"],
  },
  {
    label: "Departments",
    path: "/departments",
    icon: Building2,
    roles: ["COMPANY_OWNER", "MANAGER"],
  },
  {
  label: "SOP Management",
  path: "/sops",
  icon: ClipboardCheck,
  roles: ["COMPANY_OWNER", "MANAGER"],
  },
  {
  label: "Team Reports",
  path: "/team-reports",
  icon: ClipboardList,
  roles: ["COMPANY_OWNER", "MANAGER"],
  },
  {
  label: "My SOPs",
  path: "/my-sops",
  icon: BookOpenCheck,
  roles: ["EMPLOYEE"],
  },
  {
    label: "Daily Reports",
    path: "/daily-reports",
    icon: FileText,
    roles: ["EMPLOYEE"],
  },
  {
    label: "My Profile",
    path: "/profile",
    icon: UserCircle,
    roles: ["COMPANY_OWNER", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Change Password",
    path: "/change-password",
    icon: KeyRound,
    roles: ["COMPANY_OWNER", "MANAGER", "EMPLOYEE"],
  },
  
];

  const visibleItems = navigationItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">W</div>

        {!collapsed && (
          <div className="brand-details">
            <h2>WorkSphere</h2>
            <span>Company Workspace</span>
          </div>
        )}
      </div>

      <button
        type="button"
        className="sidebar-toggle"
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>

      <div className="sidebar-section-label">
        {!collapsed && "WORKSPACE"}
      </div>

      <nav className="sidebar-navigation">
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />

              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-logout"
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut size={19} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
