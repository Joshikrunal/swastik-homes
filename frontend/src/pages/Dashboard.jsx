import { useEffect, useState } from "react";
import API from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({});
  const [role, setRole] = useState("");

  useEffect(() => {
    API.get("/dashboard")
      .then((res) => {
        setData(res.data.data || {});
        setRole(res.data.role);
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="page-title">Dashboard</h2>

      <div className="grid-4">
        {Object.entries(data).map(([key, value]) => (
          <div className="stat-card" key={key}>
            <p>{key}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div className="page-card p-4 mt-4">
        <h4>Role Access</h4>
        <p className="text-muted mb-0">
          Logged in as <strong>{role}</strong>. Your menu and actions are limited by your role.
        </p>
      </div>
    </div>
  );
}