import { useEffect, useState } from "react";
import API from "../services/api";

export default function Users() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isReadOnly = currentUser.role === "owner";

  const [users, setUsers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "123456",
    role: "tenant",
    phone: "",
    assignedBuilding: "",
  });

  const fetchData = async () => {
    const u = await API.get("/users");
    setUsers(u.data);

    try {
      const b = await API.get("/buildings");
      setBuildings(b.data);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const reset = () => {
    setEditId(null);
    setForm({
      name: "",
      email: "",
      password: "123456",
      role: "tenant",
      phone: "",
      assignedBuilding: "",
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    if (editId) {
      await API.put(`/users/${editId}`, form);
    } else {
      await API.post("/users", form);
    }

    reset();
    fetchData();
  };

  const edit = (u) => {
    setEditId(u._id);
    setForm({
      name: u.name || "",
      email: u.email || "",
      password: "",
      role: u.role || "tenant",
      phone: u.phone || "",
      assignedBuilding: u.assignedBuilding?._id || "",
    });
  };

  const del = async (id) => {
    if (confirm("Delete this user?")) {
      await API.delete(`/users/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h2 className="page-title">Users</h2>

      {!isReadOnly && (
        <div className="form-card">
          <h5>{editId ? "Update User" : "Create User"}</h5>

          <form onSubmit={submit}>
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="owner">Owner</option>
              <option value="companyManager">Company Manager</option>
              <option value="buildingManager">Building Manager</option>
              <option value="tenant">Tenant</option>
              <option value="maintenanceStaff">Maintenance Staff</option>
            </select>

            {form.role === "buildingManager" && (
              <select value={form.assignedBuilding} onChange={(e) => setForm({ ...form, assignedBuilding: e.target.value })}>
                <option value="">Assign Building</option>
                {buildings.map((b) => (
                  <option value={b._id} key={b._id}>{b.name}</option>
                ))}
              </select>
            )}

            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

            <button>{editId ? "Update User" : "Create User"}</button>
            {editId && <button type="button" className="ms-2" onClick={reset}>Cancel</button>}
          </form>
        </div>
      )}

      <div className="table-card">
        {users.map((u) => (
          <div className="row-item" key={u._id}>
            <div>
              <strong>{u.name}</strong>
              <p className="mb-0 text-muted">{u.email} • {u.role}</p>
              {u.assignedBuilding && <small>Building: {u.assignedBuilding.name}</small>}
            </div>

            {!isReadOnly && (
              <div>
                <button className="small-btn me-2" onClick={() => edit(u)}>Edit</button>
                <button className="small-btn" onClick={() => del(u._id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}