import { useEffect, useState } from "react";
import API from "../services/api";

export default function Buildings() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isReadOnly = currentUser.role === "owner" || currentUser.role === "buildingManager";

  const [buildings, setBuildings] = useState([]);
  const [managers, setManagers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    owner: "",
    manager: "",
    numberOfFloors: "",
    totalApartments: "",
    status: "active",
  });
  const fetchData = async () => {
    const b = await API.get("/buildings");
    setBuildings(b.data);

    if (currentUser.role === "companyManager") {
      const u = await API.get("/users");
      setManagers(u.data.filter((x) => x.role === "buildingManager"));
      setOwners(u.data.filter((x) => x.role === "owner"));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const reset = () => {
    setEditId(null);
    setForm({
      name: "",
      address: "",
      city: "",
      owner: "",
      manager: "",
      status: "active",
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    if (editId) {
      await API.put(`/buildings/${editId}`, form);
    } else {
      await API.post("/buildings", form);
    }

    reset();
    fetchData();
  };

  const edit = (b) => {
    setEditId(b._id);
    setForm({
      name: b.name || "",
      address: b.address || "",
      city: b.city || "",
      owner: b.owner?._id || "",
      manager: b.manager?._id || "",
      status: b.status || "active",
    });
  };

  const del = async (id) => {
    if (confirm("Delete this building?")) {
      await API.delete(`/buildings/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h2 className="page-title">Buildings</h2>

      {!isReadOnly && (
        <div className="form-card">
          <h5>{editId ? "Update Building" : "Create Building"}</h5>

          <form onSubmit={submit}>
            <input placeholder="Building Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />

            <select value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} required>
              <option value="">Assign Building Manager</option>
              {managers.map((m) => (
                <option value={m._id} key={m._id}>{m.name}</option>
              ))}
            </select>

            <select value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })}>
              <option value="">Assign Owner</option>
              {owners.map((o) => (
                <option value={o._id} key={o._id}>{o.name}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Number of Floors"
              value={form.numberOfFloors}
              onChange={(e) => setForm({ ...form, numberOfFloors: e.target.value })}
              required
            />

            <input
              type="number"
              placeholder="Total Apartments"
              value={form.totalApartments}
              onChange={(e) => setForm({ ...form, totalApartments: e.target.value })}
              required
            />

            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
            </select>

            <button>{editId ? "Update Building" : "Create Building"}</button>
            {editId && <button type="button" className="ms-2" onClick={reset}>Cancel</button>}
          </form>
        </div>
      )}

      <div className="table-card">
        {buildings.map((b) => (
          <div className="row-item" key={b._id}>
            <div>
              <strong>{b.name}</strong>
              <p className="mb-0 text-muted">{b.address}, {b.city}</p>
              <small>Manager: {b.manager?.name || "Not assigned"} | Owner: {b.owner?.name || "Not assigned"}</small>
            </div>

            {!isReadOnly && (
              <div>
                <button className="small-btn me-2" onClick={() => edit(b)}>Edit</button>
                <button className="small-btn" onClick={() => del(b._id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}