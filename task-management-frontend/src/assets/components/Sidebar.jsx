
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  PlusCircle,
  ClipboardCheck,
  CalendarDays,
  Activity,
  Columns3,
} from "lucide-react";

const Sidebar = () => {
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/tasks", label: "All Tasks", icon: ListTodo },
    { to: "/add-task", label: "Add New Task", icon: PlusCircle },
    { to: "/kanban", label: "Task Pipeline", icon: Columns3 },
    { to: "/calendar", label: "Calendar", icon: CalendarDays },
    { to: "/activity", label: "Activity History", icon: Activity },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ClipboardCheck size={24} />
        </div>
        <span>TaskFlow</span>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <p>Organize your work.</p>
        <span>Stay focused. Get things done.</span>
      </div>
    </aside>
  );
};

export default Sidebar;
