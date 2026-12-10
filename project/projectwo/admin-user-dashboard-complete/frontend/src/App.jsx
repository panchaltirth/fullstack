import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import AdminLayout from "./layouts/AdminLayout";
import ErrorBoundary from "./components/ErrorBoundary";
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Users = lazy(() => import("./pages/Users"));
const CreateUser = lazy(() => import("./pages/CreateUser"));
const EditUser = lazy(() => import("./pages/EditUser"));
const Profile = lazy(() => import("./pages/Profile"));
const UserDashboard = lazy(() => import("./pages/UserDashboard"));

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="center">Loading...</div>}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            {/* ================= ADMIN ================= */}

            <Route element={<RoleRoute role="ADMIN" />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<Dashboard />} />

                <Route path="/admin/users" element={<Users />} />

                <Route path="/admin/users/new" element={<CreateUser />} />

                <Route path="/admin/users/:id/edit" element={<EditUser />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            {/* ================= USER ================= */}

            <Route element={<RoleRoute role="USER" />}>
              <Route element={<UserLayout />}>
                <Route path="/user" element={<UserDashboard />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            {/* ================= SHARED ================= */}
          </Route>
          <Route path="/unauthorized" element={<Unauthorized />} />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
