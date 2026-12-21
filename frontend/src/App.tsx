import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Services from './pages/Services';
import Booking from './pages/Booking';
import Confirmation from './pages/Confirmation';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/book" element={<Booking />} />
        <Route path="/booking/confirmed" element={<Confirmation />} />
      </Route>
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route
        path="*"
        element={
          <div className="grid min-h-screen place-items-center px-6 text-center">
            <div>
              <p className="text-6xl font-bold text-cyan">404</p>
              <p className="mt-3 text-slate-400">That page does not exist.</p>
              <a href="/" className="btn-ghost mt-6">Back to home</a>
            </div>
          </div>
        }
      />
    </Routes>
  );
}
