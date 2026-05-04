export default function Bookings() {
  const bookings = [
    {
      apartment: "Luxury 2BHK Apartment",
      date: "05 May 2026",
      status: "Pending",
      city: "Montreal",
    },
    {
      apartment: "Modern Downtown Studio",
      date: "08 May 2026",
      status: "Approved",
      city: "Toronto",
    },
  ];

  return (
    <div className="container py-5">
      <h2 className="section-title mb-2">Bookings</h2>
      <p className="text-muted mb-4">Manage apartment visit requests and booking status.</p>

      <div className="dashboard-card p-4">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              <th>Apartment</th>
              <th>City</th>
              <th>Visit Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking, index) => (
              <tr key={index}>
                <td>{booking.apartment}</td>
                <td>{booking.city}</td>
                <td>{booking.date}</td>
                <td>
                  <span className="badge-soft">{booking.status}</span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline-dark">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}