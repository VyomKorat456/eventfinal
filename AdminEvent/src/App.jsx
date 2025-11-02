import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';
import AdminLogin from './components/AdminLogin';

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        success: {
          duration: 3000,
          style: { background: '#22c55e', color: 'white' },
        },
        error: {
          duration: 4000,
          style: { background: '#ef4444', color: 'white' },
        },
      }} />
      <Routes>
        <Route path="/" element={<AdminLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Router>
  );
}

export default App;
