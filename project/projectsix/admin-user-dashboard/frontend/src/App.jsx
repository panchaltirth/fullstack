import { lazy, Suspense } from "react";

import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import ErrorBoundary from "./components/ErrorBoundary";

import AdminLayout from "./layouts/AdminLayout";

/*
 * Route-level code splitting.
 *
 * These components are NOT included in the initial
 * JavaScript bundle.
 *
 * React loads them when the user actually navigates
 * to the corresponding route.
 */

const Login = lazy(() => import("./pages/Login"));

const Dashboard = lazy(() => import("./pages/Dashboard"));

const Users = lazy(() => import("./pages/Users"));

const CreateUser = lazy(() => import("./pages/CreateUser"));

const EditUser = lazy(() => import("./pages/EditUser"));

const Profile = lazy(() => import("./pages/Profile"));
const UserDashboard = lazy(() => import("./pages/UserDashboard"));
function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p>Loading page...</p>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* =========================================
              PUBLIC ROUTES
              ========================================= */}

          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />

          {/* =========================================
              PROTECTED APPLICATION
              ========================================= */}

          <Route element={<ProtectedRoute />}>
            {/* =======================================
                ADMIN ROUTES
                ======================================= */}

            <Route element={<RoleRoute role="ADMIN" />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<Dashboard />} />

                <Route path="/admin/users" element={<Users />} />

                <Route path="/admin/users/new" element={<CreateUser />} />

                <Route path="/admin/users/:id/edit" element={<EditUser />} />
                <Route path="/user" element={<UserDashboard />} />
              </Route>
            </Route>

            {/* =======================================
                USER PROFILE
                ======================================= */}

            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* =========================================
              UNKNOWN ROUTES
              ========================================= */}

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
