import { Navigate, Route, Routes } from 'react-router-dom';
import { getToken, getStoredUser } from './api/client.js';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Customers from './pages/Customers.jsx';
import CustomerDetails from './pages/CustomerDetails.jsx';
import Orders from './pages/Orders.jsx';
import OrderForm from './pages/OrderForm.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import Resources from './pages/Resources.jsx';
import Payments from './pages/Payments.jsx';
import Reports from './pages/Reports.jsx';
import UsersAdmin from './pages/UsersAdmin.jsx';

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

function AdminOnly({ children }) {
  const user = getStoredUser();
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/:id" element={<CustomerDetails />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/new" element={<OrderForm />} />
        <Route path="orders/:id/edit" element={<OrderForm />} />
        <Route path="orders/:id" element={<OrderDetails />} />
        <Route path="resources" element={<Resources />} />
        <Route path="payments" element={<Payments />} />
        <Route path="reports" element={<Reports />} />
        <Route
          path="users"
          element={
            <AdminOnly>
              <UsersAdmin />
            </AdminOnly>
          }
        />
      </Route>
    </Routes>
  );
}
