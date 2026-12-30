import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import JobForm from "./pages/JobForm";
import Board from "./pages/Board";
import Calendar from "./pages/Calendar";
import Preparation from "./pages/Preparation";
import Checklist from "./pages/Checklist";
import Coach from "./pages/Coach";
import Profile from "./pages/Profile";

function ProtectedRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <DataProvider key={user.uid}>
      <Layout />
    </DataProvider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login key="login" />} />
      <Route path="/signup" element={<Login key="signup" />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/applications/new" element={<JobForm />} />
        <Route path="/applications/:id/edit" element={<JobForm />} />
        <Route path="/board" element={<Board />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/prepare" element={<Preparation />} />
        <Route path="/checklist" element={<Checklist />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
