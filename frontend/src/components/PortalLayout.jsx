import { Link, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaBuilding, FaUsers, FaHome, FaCalendarCheck, FaMoneyBill, FaTools, FaTachometerAlt, FaMoon, FaSun } from "react-icons/fa";

export default function PortalLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user.role;
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const menu = {
    companyManager: [
      ["Dashboard", "/portal", <FaTachometerAlt />],
      ["Users", "/portal/users", <FaUsers />],
      ["Buildings", "/portal/buildings", <FaBuilding />],
      ["Apartments", "/portal/apartments", <FaHome />],
      ["Visits", "/portal/visits", <FaCalendarCheck />],
      ["Bills", "/portal/bills", <FaMoneyBill />],
      ["Maintenance", "/portal/maintenance", <FaTools />],
    ],
    owner: [
      ["Dashboard", "/portal", <FaTachometerAlt />],
      ["Users", "/portal/users", <FaUsers />],
      ["Buildings", "/portal/buildings", <FaBuilding />],
      ["Apartments", "/portal/apartments", <FaHome />],
      ["Visits", "/portal/visits", <FaCalendarCheck />],
      ["Bills", "/portal/bills", <FaMoneyBill />],
      ["Maintenance", "/portal/maintenance", <FaTools />],
    ],
    buildingManager: [
      ["Dashboard", "/portal", <FaTachometerAlt />],
      ["Apartments", "/portal/apartments", <FaHome />],
      ["Visits", "/portal/visits", <FaCalendarCheck />],
      ["Bills", "/portal/bills", <FaMoneyBill />],
      ["Maintenance", "/portal/maintenance", <FaTools />],
    ],
    tenant: [
      ["Dashboard", "/portal", <FaTachometerAlt />],
      ["Bills", "/portal/bills", <FaMoneyBill />],
      ["Maintenance", "/portal/maintenance", <FaTools />],
    ],
    maintenanceStaff: [
      ["Dashboard", "/portal", <FaTachometerAlt />],
      ["Maintenance", "/portal/maintenance", <FaTools />],
    ],
  };

  return (
    <div className="portal">
      <aside className="sidebar">
        <div>
          <h3 className="brand">Swastik Homes</h3>
          <p className="role-badge">{role}</p>

          <nav className="side-menu">
            {(menu[role] || []).map(([label, path, icon]) => (
              <Link to={path} key={path}>
                {icon} <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <button className="theme-btn" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? <FaMoon /> : <FaSun />} Theme
          </button>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </aside>

      <main className="portal-content">
        <div className="topbar">
          <div>
            <h5>Welcome, {user.name}</h5>
            <small>{user.email}</small>
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}