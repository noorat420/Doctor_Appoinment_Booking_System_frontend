import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import PatientLayout from "./PatientLayout";
import Home from "./pages/Home";
import DoctorsList from "./pages/DoctorsList";
import DoctorDetail from "./pages/DoctorDetail";
import MyAppointments from "./pages/MyAppointments";
import PatientProfile from "./pages/Profile";

// Everything under /patient/* — loaded as its own chunk by app/router.jsx.
function PatientRoutes() {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="home" replace />} />
        <Route path="home" element={<Home />} />
        <Route path="doctors" element={<DoctorsList />} />
        <Route path="doctors/:doctorId" element={<DoctorDetail />} />
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="profile" element={<PatientProfile />} />
        <Route path="*" element={<Navigate to="home" replace />} />
      </Route>
    </Routes>
  );
}

export default PatientRoutes;
