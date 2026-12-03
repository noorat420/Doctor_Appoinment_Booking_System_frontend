import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import DoctorLayout from "./DoctorLayout";
import DoctorLogin from "./auth/DoctorLogin";
import Today from "./pages/Today";

// Everything under /doctor/* — its own chunk. Doctors get exactly one screen: today's
// schedule, read-only. Slots, cancellations and profile changes are the manager's job.
function DoctorRoutes() {
  return (
    <Routes>
      <Route path="login" element={<DoctorLogin />} />

      <Route
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route path="today" element={<Today />} />
        <Route path="*" element={<Navigate to="today" replace />} />
      </Route>
    </Routes>
  );
}

export default DoctorRoutes;
