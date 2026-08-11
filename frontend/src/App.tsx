import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CustomersPage from './pages/CustomersPage';
import ProductsPage from './pages/ProductsPage';
import ChallansPage from './pages/ChallansPage';
import './App.css';

function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('erp_token'));
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('erp_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('erp_token', token);
    } else {
      localStorage.removeItem('erp_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('erp_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('erp_user');
    }
  }, [user]);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  if (!token) {
    return <LoginPage onLogin={(newToken, newUser) => { setToken(newToken); setUser(newUser); }} />;
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="sidebar">
          <h1>Fundsroom ERP</h1>
          <ul>
            <li><Link to="/">Dashboard</Link></li>
            <li><Link to="/customers">Customers</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/challans">Challans</Link></li>
            <li><button onClick={handleLogout}>Logout</button></li>
          </ul>
        </nav>
        <main className="content">
          <Routes>
            <Route path="/" element={<DashboardPage user={user} />} />
            <Route path="/customers" element={<CustomersPage token={token} />} />
            <Route path="/products" element={<ProductsPage token={token} />} />
            <Route path="/challans" element={<ChallansPage token={token} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
