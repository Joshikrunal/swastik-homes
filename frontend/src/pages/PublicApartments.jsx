import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";

export default function PublicApartments() {
  const [apartments, setApartments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    visitorName: "",
    visitorEmail: "",
    visitorPhone: "",
    preferredDate: "",
    message: "",
  });

  useEffect(() => {
    API.get("/apartments/public/available")
      .then((res) => setApartments(res.data))
      .catch((err) => {
        console.log(err);
        alert("Failed to load apartments");
      });
  }, []);

  const submitVisit = async (e) => {
    e.preventDefault();

    if (!selected) {
      alert("Please select an apartment first");
      return;
    }

    try {
      await API.post("/visits/public", {
        visitorName: form.visitorName,
        visitorEmail: form.visitorEmail,
        visitorPhone: form.visitorPhone,
        preferredDate: form.preferredDate,
        message: form.message,
        apartment: selected._id,
      });

      alert("Visit appointment request sent successfully");

      setSelected(null);
      setForm({
        visitorName: "",
        visitorEmail: "",
        visitorPhone: "",
        preferredDate: "",
        message: "",
      });
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to book visit");
    }
  };

  return (
    <>
      <nav className="public-nav">
        <h3>Swastik Homes</h3>
        <div>
          <Link to="/">Home</Link>
          <Link to="/login" className="nav-action">
            Portal Login
          </Link>
        </div>
      </nav>

      <div className="container py-5">
        <h2 className="page-title">Available Apartments</h2>

        <div className="row g-4">
          {apartments.map((apt) => (
            <div className="col-md-4" key={apt._id}>
              <div className="page-card overflow-hidden">
                <img
                  src={
                    apt.imageUrl ||
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"
                  }
                  alt={apt.title}
                  style={{ width: "100%", height: 220, objectFit: "cover" }}
                />

                <div className="p-4">
                  <span className="status">{apt.status}</span>
                  <h4 className="mt-3">{apt.title}</h4>
                  <p className="text-muted">
                    {apt.building?.name} - {apt.building?.city}
                  </p>
                  <p>
                    {apt.rooms} rooms • {apt.bathrooms} bathrooms
                  </p>
                  <h5>${apt.rent}/month</h5>

                  <button
                    type="button"
                    className="small-btn mt-3"
                    onClick={() => setSelected(apt)}
                  >
                    Book Visit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div className="form-card mt-5">
            <h4>Book Visit for {selected.title}</h4>

            <form onSubmit={submitVisit}>
              <input
                placeholder="Your Name"
                value={form.visitorName}
                onChange={(e) =>
                  setForm({ ...form, visitorName: e.target.value })
                }
                required
              />

              <input
                type="email"
                placeholder="Your Email"
                value={form.visitorEmail}
                onChange={(e) =>
                  setForm({ ...form, visitorEmail: e.target.value })
                }
                required
              />

              <input
                placeholder="Phone"
                value={form.visitorPhone}
                onChange={(e) =>
                  setForm({ ...form, visitorPhone: e.target.value })
                }
                required
              />

              <input
                type="datetime-local"
                value={form.preferredDate}
                onChange={(e) =>
                  setForm({ ...form, preferredDate: e.target.value })
                }
                required
              />

              <textarea
                placeholder="Message"
                value={form.message}
                onChange={(e) =>
                  setForm({ ...form, message: e.target.value })
                }
              />

              <button type="submit">Submit Appointment Request</button>

              <button
                type="button"
                className="ms-2"
                onClick={() => setSelected(null)}
              >
                Cancel
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}