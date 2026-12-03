import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Spinner } from "../components/ui";
import { getCurrentUser, PORTAL_HOME } from "../services/authService";

// Each portal is a separate chunk, loaded only when visited:
//  - /patient/*  → portals/patient/routes.jsx
//  - /doctor/*   → portals/doctor/routes.jsx  (sign-in + read-only "today" view)
//  - /manager/*  → portals/manager/routes.jsx (sign-in + clinic operations)
// The main bundle knows nothing about staff screens beyond their URL prefixes.
// Auth screens are lazy too: they share one chunk with the form libraries (RHF + Zod),
// keeping those out of the main bundle.
const Landing = lazy(() => import("../portals/public/Landing"));
const PatientLogin = lazy(() => import("../portals/public/PatientLogin"));
const PatientRegister = lazy(() => import("../portals/public/PatientRegister"));
const PatientRoutes = lazy(() => import("../portals/patient/routes"));
const DoctorRoutes = lazy(() => import("../portals/doctor/routes"));
const ManagerRoutes = lazy(() => import("../portals/manager/routes"));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center text-primary-500">
      <Spinner className="size-8" />
    </div>
  );
}

// "/" → signed-in users go to their own portal; everyone else sees the landing page.
function RootPage() {
  const session = getCurrentUser();
  const home = session && PORTAL_HOME[session.role];
  return home ? <Navigate to={home} replace /> : <Landing />;
}

// Unknown URLs → own portal home, or the landing page.
function RootRedirect() {
  const session = getCurrentUser();
  return <Navigate to={(session && PORTAL_HOME[session.role]) || "/"} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<RootPage />} />

          {/* Public patient auth */}
          <Route path="/login" element={<PatientLogin />} />
          <Route path="/register" element={<PatientRegister />} />

          {/* Portals */}
          <Route path="/patient/*" element={<PatientRoutes />} />
          <Route path="/doctor/*" element={<DoctorRoutes />} />
          <Route path="/manager/*" element={<ManagerRoutes />} />

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
