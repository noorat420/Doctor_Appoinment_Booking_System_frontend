import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import ManagerLayout from "./ManagerLayout";
import ManagerLogin from "./auth/ManagerLogin";
import ManagerAppointments from "./pages/Appointments";
import ManagerDoctors from "./pages/Doctors";
import ManagerSchedule from "./pages/Schedule";

// Everything under /manager/* — its own chunk. No public sign-up: manager accounts
// are created with `flask create-manager` on the server.
function ManagerRoutes() {
  return (
    <Routes>
      <Route path="login" element={<ManagerLogin />} />

      <Route
        element={
          <ProtectedRoute allowedRole="manager">
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="appointments" element={<ManagerAppointments />} />
        <Route path="doctors" element={<ManagerDoctors />} />
        <Route path="schedule" element={<ManagerSchedule />} />
        <Route path="*" element={<Navigate to="appointments" replace />} />
      </Route>
    </Routes>
  );
}

export default ManagerRoutes;
