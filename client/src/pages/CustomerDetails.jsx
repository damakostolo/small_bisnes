import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function CustomerDetails() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([api(`/customers/${id}`), api(`/customers/${id}/orders`)]).then(([c, o]) => {
      setCustomer(c);
      setOrders(o);
    });
  }, [id]);

  if (!customer) return <div className="muted">Завантаження клієнта...</div>;

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Історія клієнта</span>
          <h1>{customer.fullName}</h1>
          <p>{customer.phone} · {customer.email}</p>
        </div>
        <Link className="secondary-btn" to="/customers">Назад</Link>
      </div>
      <div className="panel">
        <h2>Замовлення клієнта</h2>
        <table>
          <thead><tr><th>ID</th><th>Статус</th><th>Оплата</th><th>Сума</th><th>Дата</th></tr></thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td><Link to={`/orders/${order.id}`}>#{order.id}</Link></td>
                <td><StatusBadge value={order.status} /></td>
                <td><StatusBadge type="payment" value={order.paymentStatus} /></td>
                <td>{money(order.totalAmount)}</td>
                <td>{new Date(order.createdAt).toLocaleDateString('uk-UA')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
