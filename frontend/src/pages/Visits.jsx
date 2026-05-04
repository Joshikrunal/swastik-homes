import { useEffect, useState } from "react";
import API from "../services/api";

export default function Visits() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isReadOnly = currentUser.role === "owner";

  const [visits, setVisits] = useState([]);

  const fetchData = async () => {
    const res = await API.get("/visits");
    setVisits(res.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id, status) => {
    await API.put(`/visits/${id}`, { status });
    fetchData();
  };

  const del = async (id) => {
    if (confirm("Delete visit request?")) {
      await API.delete(`/visits/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h2 className="page-title">Visit Appointments</h2>

      <div className="table-card">
        {visits.map((v) => (
          <div className="row-item" key={v._id}>
            <div>
              <strong>{v.visitorName}</strong>
              <p className="mb-0 text-muted">
                {v.visitorEmail} • {v.visitorPhone}
              </p>
              <small>
                Apartment: {v.apartment?.title} • Building: {v.building?.name} •{" "}
                <span className="status">{v.status}</span>
              </small>
            </div>

            {!isReadOnly && (
              <div>
                {v.status === "pending" && (
                  <>
                    <button className="small-btn me-2" onClick={() => updateStatus(v._id, "approved")}>Approve</button>
                    <button className="small-btn me-2" onClick={() => updateStatus(v._id, "rejected")}>Reject</button>
                  </>
                )}
                {currentUser.role === "companyManager" && (
                  <button className="small-btn" onClick={() => del(v._id)}>Delete</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}