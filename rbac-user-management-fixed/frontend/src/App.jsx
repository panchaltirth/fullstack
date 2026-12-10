import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import ErrorBoundary from "./components/ErrorBoundary";

// Authentication pages
const Login = lazy(() =>
  import("./pages/AuthPages").then((module) => ({
    default: module.Login,
  })),
);

const Forgot = lazy(() =>
  import("./pages/AuthPages").then((module) => ({
    default: module.Forgot,
  })),
);

const Reset = lazy(() =>
  import("./pages/AuthPages").then((module) => ({
    default: module.Reset,
  })),
);

// Admin pages
const AdminDashboard = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.Dashboard,
  })),
);

const AdminUsers = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.Users,
  })),
);

const AddUser = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.AddUser,
  })),
);

const EditUser = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.EditUser,
  })),
);

const UserDetails = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.Details,
  })),
);

const AdminProfile = lazy(() =>
  import("./pages/AdminPages").then((module) => ({
    default: module.Profile,
  })),
);

// User pages
const UserDashboard = lazy(() =>
  import("./pages/UserPages").then((module) => ({
    default: module.Dashboard,
  })),
);

const UserProfile = lazy(() =>
  import("./pages/UserPages").then((module) => ({
    default: module.Profile,
  })),
);

const EditProfile = lazy(() =>
  import("./pages/UserPages").then((module) => ({
    default: module.EditProfile,
  })),
);

// Home redirect
function Home() {
  const { user, ready } = useAuth();

  if (!ready) {
    return <p className="center">Loading...</p>;
  }

  return <Navigate to={user ? `/${user.role}/dashboard` : "/login"} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<p className="center">Loading page...</p>}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<Forgot />} />
          <Route path="/reset-password" element={<Reset />} />

          {/* Admin routes */}
          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="/admin" element={<Layout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/new" element={<AddUser />} />
              <Route path="users/:id" element={<UserDetails />} />
              <Route path="users/:id/edit" element={<EditUser />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
          </Route>

          {/* User routes */}
          <Route element={<ProtectedRoute roles={["user"]} />}>
            <Route path="/user" element={<Layout />}>
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="profile/edit" element={<EditProfile />} />
            </Route>
          </Route>

          {/* Unknown routes */}
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
