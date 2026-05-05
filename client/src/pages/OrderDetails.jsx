import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ban, Check, Play, RefreshCw } from 'lucide-react';
import { api, money } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setOrder(await api(`/orders/${id}`));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [id]);

  async function action(path) {
    setError('');
    try {
      setOrder(await api(`/orders/${id}/${path}`, { method: 'POST' }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function setStatus(status) {
    setError('');
    try {
      setOrder(await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }));
    } catch (err) {
      setError(err.message);
    }
  }

  if (!order) return <div className="muted">Завантаження замовлення...</div>;

  const paid = order.payments.reduce((sum, payment) => sum + Number(payment.status === 'paid' ? payment.amount : 0), 0);

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Деталі</span>
          <h1>Замовлення #{order.id}</h1>
          <p>{order.customerName} · {money(order.totalAmount)}</p>
        </div>
        <Link className="secondary-btn" to="/orders">Назад</Link>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="panel">
        <div className="toolbar">
          <StatusBadge value={order.status} />
          <StatusBadge type="payment" value={order.paymentStatus} />
          {order.status === 'new' && <button className="primary-btn" onClick={() => action('confirm')}><Check size={16} />Підтвердити</button>}
          {['confirmed', 'in_progress', 'waiting_payment'].includes(order.status) && (
            <>
              <button className="secondary-btn" onClick={() => setStatus('in_progress')}><Play size={16} />У роботу</button>
              <button className="primary-btn" onClick={() => action('complete')}><Check size={16} />Завершити</button>
              <button className="secondary-btn" onClick={() => action('cancel')}><Ban size={16} />Скасувати</button>
            </>
          )}
          <button className="secondary-btn" onClick={load}><RefreshCw size={16} />Оновити</button>
        </div>
        <p>{order.comment}</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ресурс</th><th>Кількість</th><th>Ціна</th><th>Сума</th><th>Доступно</th></tr></thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.resourceName}</td>
                  <td>{item.quantity} {item.unit}</td>
                  <td>{money(item.price)}</td>
                  <td>{money(item.subtotal)}</td>
                  <td>{item.availableQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel">
        <h2>Оплати</h2>
        <p>Сплачено: <strong>{money(paid)}</strong> із {money(order.totalAmount)}</p>
        <table>
          <thead><tr><th>Сума</th><th>Метод</th><th>Статус</th><th>Дата</th></tr></thead>
          <tbody>
            {order.payments.map((payment) => (
              <tr key={payment.id}>
                <td>{money(payment.amount)}</td>
                <td>{payment.method}</td>
                <td>{payment.status}</td>
                <td>{payment.paidAt ? new Date(payment.paidAt).toLocaleString('uk-UA') : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
