import { useEffect, useState } from "react";
import API from "../services/api";

export default function Apartments() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isReadOnly = currentUser.role === "owner";

  const [apartments, setApartments] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    building: "",
    unitNumber: "",
    title: "",
    description: "",
    rent: "",
    rooms: "",
    bathrooms: "",
    imageUrl: "",
    status: "available",
    tenant: "",
  });

  const fetchData = async () => {
    const a = await API.get("/apartments");
    setApartments(a.data);

    const b = await API.get("/buildings");
    setBuildings(b.data);

    if (currentUser.role === "companyManager" || currentUser.role === "buildingManager") {
      const u = await API.get("/users").catch(() => ({ data: [] }));
      setTenants(u.data.filter((x) => x.role === "tenant"));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const reset = () => {
    setEditId(null);
    setForm({
      building: "",
      unitNumber: "",
      title: "",
      description: "",
      rent: "",
      rooms: "",
      bathrooms: "",
      imageUrl: "",
      status: "available",
      tenant: "",
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      rent: Number(form.rent),
      rooms: Number(form.rooms),
      bathrooms: Number(form.bathrooms),
      tenant: form.tenant || null,
    };

    if (editId) {
      await API.put(`/apartments/${editId}`, payload);
    } else {
      await API.post("/apartments", payload);
    }

    reset();
    fetchData();
  };

  const edit = (a) => {
    setEditId(a._id);
    setForm({
      building: a.building?._id || "",
      unitNumber: a.unitNumber || "",
      title: a.title || "",
      description: a.description || "",
      rent: a.rent || "",
      rooms: a.rooms || "",
      bathrooms: a.bathrooms || "",
      imageUrl: a.imageUrl || "",
      status: a.status || "available",
      tenant: a.tenant?._id || "",
    });
  };

  const del = async (id) => {
    if (confirm("Delete this apartment?")) {
      await API.delete(`/apartments/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h2 className="page-title">Apartments</h2>

      {!isReadOnly && (
        <div className="form-card">
          <h5>{editId ? "Update Apartment" : "Create Apartment"}</h5>

          <form onSubmit={submit}>
            <select value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} required>
              <option value="">Select Building</option>
              {buildings.map((b) => (
                <option value={b._id} key={b._id}>{b.name}</option>
              ))}
            </select>

            <input placeholder="Unit Number" value={form.unitNumber} onChange={(e) => setForm({ ...form, unitNumber: e.target.value })} required />
            <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <input type="number" placeholder="Rent" value={form.rent} onChange={(e) => setForm({ ...form, rent: e.target.value })} required />
            <input type="number" placeholder="Rooms" value={form.rooms} onChange={(e) => setForm({ ...form, rooms: e.target.value })} required />
            <input type="number" placeholder="Bathrooms" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} required />
            <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />

            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <select value={form.tenant} onChange={(e) => setForm({ ...form, tenant: e.target.value })}>
              <option value="">Assign Tenant</option>
              {tenants.map((t) => (
                <option value={t._id} key={t._id}>{t.name}</option>
              ))}
            </select>

            <button>{editId ? "Update Apartment" : "Create Apartment"}</button>
            {editId && <button type="button" className="ms-2" onClick={reset}>Cancel</button>}
          </form>
        </div>
      )}

      <div className="table-card">
        {apartments.map((a) => (
          <div className="row-item" key={a._id}>
            <div>
              <strong>{a.title}</strong>
              <p className="mb-0 text-muted">
                Unit {a.unitNumber} • {a.building?.name} • ${a.rent}
              </p>
              <small>Status: <span className="status">{a.status}</span> Tenant: {a.tenant?.name || "None"}</small>
            </div>

            {!isReadOnly && (
              <div>
                <button className="small-btn me-2" onClick={() => edit(a)}>Edit</button>
                {currentUser.role === "companyManager" && (
                  <button className="small-btn" onClick={() => del(a._id)}>Delete</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}