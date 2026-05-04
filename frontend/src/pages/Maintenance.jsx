import { useEffect, useState } from "react";
import API from "../services/api";

export default function Maintenance() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [requests, setRequests] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [staff, setStaff] = useState([]);

  const [form, setForm] = useState({
    apartment: "",
    title: "",
    description: "",
    priority: "medium",
  });

  const fetchData = async () => {
    const r = await API.get("/maintenance");
    setRequests(r.data);

    if (currentUser.role === "tenant") {
      try {
        const a = await API.get("/apartments");
        setApartments(a.data);
      } catch {}
    }

    if (currentUser.role === "companyManager" || currentUser.role === "buildingManager") {
      const u = await API.get("/users").catch(() => ({ data: [] }));
      setStaff(u.data.filter((x) => x.role === "maintenanceStaff"));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createRequest = async (e) => {
    e.preventDefault();

    await API.post("/maintenance", form);

    setForm({
      apartment: "",
      title: "",
      description: "",
      priority: "medium",
    });

    fetchData();
  };

  const update = async (id, data) => {
    await API.put(`/maintenance/${id}`, data);
    fetchData();
  };

  return (
    <div>
      <h2 className="page-title">Maintenance</h2>

      {currentUser.role === "tenant" && (
        <div className="form-card">
          <h5>Create Maintenance Request</h5>

          <form onSubmit={createRequest}>
            <select value={form.apartment} onChange={(e) => setForm({ ...form, apartment: e.target.value })} required>
              <option value="">Select Apartment</option>
              {apartments.map((a) => (
                <option value={a._id} key={a._id}>{a.title} - {a.unitNumber}</option>
              ))}
            </select>

            <input placeholder="Issue Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />

            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <button>Create Request</button>
          </form>
        </div>
      )}

      <div className="table-card">
        {requests.map((m) => (
          <div className="row-item" key={m._id}>
            <div>
              <strong>{m.title}</strong>
              <p className="mb-0 text-muted">
                Tenant: {m.tenant?.name} • Apt: {m.apartment?.unitNumber} • Priority: {m.priority}
              </p>
              <small>Status: <span className="status">{m.status}</span> Assigned: {m.assignedTo?.name || "None"}</small>
            </div>

            <div>
              {(currentUser.role === "companyManager" || currentUser.role === "buildingManager") && (
                <select
                  className="me-2"
                  onChange={(e) => update(m._id, { assignedTo: e.target.value })}
                  defaultValue={m.assignedTo?._id || ""}
                >
                  <option value="">Assign Staff</option>
                  {staff.map((s) => (
                    <option value={s._id} key={s._id}>{s.name}</option>
                  ))}
                </select>
              )}

              {currentUser.role === "maintenanceStaff" && m.status !== "completed" && (
                <>
                  <button className="small-btn me-2" onClick={() => update(m._id, { status: "inProgress" })}>Start</button>
                  <button className="small-btn" onClick={() => update(m._id, { status: "completed" })}>Complete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}