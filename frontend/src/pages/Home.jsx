import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <nav className="public-nav">
        <h3>Swastik Homes</h3>
        <div>
          <Link to="/apartments">Apartments</Link>
          <Link to="/login" className="nav-action">Portal Login</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">Smart Property Management</span>
          <h1>Modern rental management for buildings, tenants, and maintenance teams.</h1>
          <p>
            Explore available apartments, request visits, and manage your property operations
            through a secure role-based portal.
          </p>
          <div className="hero-actions">
            <Link to="/apartments" className="primary-btn">View Apartments</Link>
            <Link to="/login" className="outline-btn">Portal Login</Link>
          </div>
        </div>
      </section>

      <section className="features container">
        {["Role-based portal", "Apartment visits", "Tenant billing", "Maintenance workflow"].map((x) => (
          <div className="feature-card" key={x}>
            <h4>{x}</h4>
            <p>Designed for real property management operations.</p>
          </div>
        ))}
      </section>
    </>
  );
}