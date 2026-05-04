import { useEffect, useState } from "react";
import API from "../services/api";

export default function Bills() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const canCreate = currentUser.role === "companyManager";

  const [bills, setBills] = useState([]);
  const [users, setUsers] = useState([]);
  const [apartments, setApartments] = useState([]);

  const [form, setForm] = useState({
    tenant: "",
    apartment: "",
    building: "",
    billType: "rent",
    amount: "",
    dueDate: "",
  });

  const fetchData = async () => {
    const res = await API.get("/bills");
    setBills(res.data);

    if (canCreate) {
      const u = await API.get("/users");
      setUsers(u.data.filter((x) => x.role === "tenant"));

      const a = await API.get("/apartments");
      setApartments(a.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    const apartment = apartments.find((a) => a._id === form.apartment);

    await API.post("/bills", {
      ...form,
      building: apartment?.building?._id,
      amount: Number(form.amount),
    });

    setForm({
      tenant: "",
      apartment: "",
      building: "",
      billType: "rent",
      amount: "",
      dueDate: "",
    });

    fetchData();
  };

  const pay = async (id) => {
    await API.put(`/bills/${id}/pay`, { paymentMethod: "online" });
    fetchData();
  };

  return (
    <div>
      <h2 className="page-title">Bills</h2>

      {canCreate && (
        <div className="form-card">
          <h5>Create Bill</h5>

          <form onSubmit={submit}>
            <select value={form.tenant} onChange={(e) => setForm({ ...form, tenant: e.target.value })} required>
              <option value="">Select Tenant</option>
              {users.map((u) => (
                <option value={u._id} key={u._id}>{u.name}</option>
              ))}
            </select>

            <select value={form.apartment} onChange={(e) => setForm({ ...form, apartment: e.target.value })} required>
              <option value="">Select Apartment</option>
              {apartments.map((a) => (
                <option value={a._id} key={a._id}>{a.title} - {a.unitNumber}</option>
              ))}
            </select>

            <select value={form.billType} onChange={(e) => setForm({ ...form, billType: e.target.value })}>
              <option value="rent">Rent</option>
              <option value="electricity">Electricity</option>
              <option value="water">Water</option>
              <option value="maintenance">Maintenance</option>
              <option value="other">Other</option>
            </select>

            <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />

            <button>Create Bill</button>
          </form>
        </div>
      )}

      <div className="table-card">
        {bills.map((b) => (
          <div className="row-item" key={b._id}>
            <div>
              <strong>${b.amount}</strong>
              <p className="mb-0 text-muted">
                {b.billType} • Tenant: {b.tenant?.name} • Apt: {b.apartment?.unitNumber}
              </p>
              <small>Status: <span className="status">{b.status}</span></small>
            </div>

            {currentUser.role === "tenant" && b.status !== "paid" && (
              <button className="small-btn" onClick={() => pay(b._id)}>Pay Bill</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}