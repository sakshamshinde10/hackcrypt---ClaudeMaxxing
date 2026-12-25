import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './layouts/AppShell';
import ActivityLogs from './pages/ActivityLogs';
import Analytics from './pages/Analytics';
import Departments from './pages/Departments';
import Help from './pages/Help';
import Home from './pages/Home';
import Legal from './pages/Legal';
import Login from './pages/Login';
import Overview from './pages/Overview';
import PatientRegister from './pages/PatientRegister';
import PatientStatus from './pages/PatientStatus';
import Queue from './pages/Queue';
import Records from './pages/Records';
import Register from './pages/Register';
import Review from './pages/Review';
import Settings from './pages/Settings';
import { useSession } from './store/useSession';

function StaffOnly() {
  const signedIn = useSession((s) => s.signedIn);
  const { pathname, search } = useLocation();
  return signedIn ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />;
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="patient/register" element={<PatientRegister />} />
        <Route path="patient/status/:token?" element={<PatientStatus />} />
        <Route path="privacy" element={<Legal page="privacy" />} />
        <Route path="terms" element={<Legal page="terms" />} />
        <Route path="disclaimer" element={<Legal page="disclaimer" />} />
        <Route element={<StaffOnly />}>
          <Route element={<AppShell />}>
            <Route path="dashboard" element={<Overview />} />
            <Route path="register" element={<Register />} />
            <Route path="queue" element={<Queue />} />
            <Route path="triage" element={<Review />} />
            <Route path="departments" element={<Departments />} />
            <Route path="records" element={<Records />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="activity" element={<ActivityLogs />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<Help />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
