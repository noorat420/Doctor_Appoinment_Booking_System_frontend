import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import DoctorLayout from "./DoctorLayout";
import DoctorLogin from "./auth/DoctorLogin";
import DoctorRegister from "./auth/DoctorRegister";
import Agenda from "./pages/Agenda";
import DoctorAppointments from "./pages/Appointments";
import Availability from "./pages/Availability";
import BulkSlots from "./pages/BulkSlots";
import DoctorProfile from "./pages/Profile";

// Everything under /doctor/* — its own chunk, so the patient bundle doesn't
// contain any doctor screen (sign-in screens included).
function DoctorRoutes() {
  return (
    <Routes>
      {/* Public clinician auth */}
      <Route path="login" element={<DoctorLogin />} />
      <Route path="register" element={<DoctorRegister />} />

      {/* Clinician app */}
      <Route
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="agenda" replace />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="availability" element={<Availability />} />
        <Route path="bulk-slots" element={<BulkSlots />} />
        <Route path="profile" element={<DoctorProfile />} />
        <Route path="*" element={<Navigate to="agenda" replace />} />
      </Route>
    </Routes>
  );
}

export default DoctorRoutes;
