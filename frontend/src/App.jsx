import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import PublicApartments from "./pages/PublicApartments";

import PortalLayout from "./components/PortalLayout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Buildings from "./pages/Buildings";
import Apartments from "./pages/Apartments";
import Visits from "./pages/Visits";
import Bills from "./pages/Bills";
import Maintenance from "./pages/Maintenance";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/apartments" element={<PublicApartments />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/portal"
          element={
            <ProtectedRoute>
              <PortalLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="buildings" element={<Buildings />} />
          <Route path="apartments" element={<Apartments />} />
          <Route path="visits" element={<Visits />} />
          <Route path="bills" element={<Bills />} />
          <Route path="maintenance" element={<Maintenance />} />
        </Route>
      </Routes>
    </Router>
  );
}