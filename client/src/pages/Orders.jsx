import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RotateCw, Trash2 } from 'lucide-react';
import { api, labels, money } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setOrders(await api(`/orders?status=${status}`));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [status]);

  async function remove(id) {
    if (!confirm('Видалити замовлення?')) return;
    try {
      await api(`/orders/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Операції</span>
          <h1>Замовлення</h1>
        </div>
        <Link className="primary-btn" to="/orders/new"><Plus size={17} />Створити</Link>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="panel">
        <div className="toolbar">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Усі статуси</option>
            {Object.entries(labels.statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button className="secondary-btn" onClick={load}><RotateCw size={16} />Оновити</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Клієнт</th><th>Статус</th><th>Оплата</th><th>Сума</th><th>Дедлайн</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/orders/${order.id}`}>#{order.id}</Link></td>
                  <td>{order.customerName}</td>
                  <td><StatusBadge value={order.status} /></td>
                  <td><StatusBadge type="payment" value={order.paymentStatus} /></td>
                  <td>{money(order.totalAmount)}</td>
                  <td>{order.deadline ? new Date(order.deadline).toLocaleDateString('uk-UA') : '-'}</td>
                  <td className="actions">
                    {order.status === 'new' && <Link to={`/orders/${order.id}/edit`}>Ред.</Link>}
                    <button title="Видалити" onClick={() => remove(order.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
