import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { api, money } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ orderId: '', amount: '', method: 'cash' });
  const [error, setError] = useState('');

  async function load() {
    const [p, o] = await Promise.all([api('/payments'), api('/orders')]);
    setPayments(p);
    setOrders(o);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const selected = useMemo(() => orders.find((order) => Number(order.id) === Number(form.orderId)), [orders, form.orderId]);
  const alreadyPaid = Number(selected?.paidAmount || 0);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await api('/payments', { method: 'POST', body: { ...form, orderId: Number(form.orderId), amount: Number(form.amount) } });
      setForm({ orderId: '', amount: '', method: 'cash' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Фінанси</span>
          <h1>Оплати</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="two-col">
        <form className="panel form-grid" onSubmit={submit}>
          <h2>Додати оплату</h2>
          <select value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}>
            <option value="">Виберіть замовлення</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>#{order.id} · {order.customerName} · {money(order.totalAmount)}</option>
            ))}
          </select>
          {selected && (
            <div className="summary-box">
              <span>Сума замовлення: {money(selected.totalAmount)}</span>
              <span>Внесено: {money(alreadyPaid)}</span>
              <StatusBadge type="payment" value={selected.paymentStatus} />
            </div>
          )}
          <input type="number" min="0.01" step="0.01" placeholder="Сума" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            <option value="cash">Готівка</option>
            <option value="card">Картка</option>
            <option value="bank_transfer">Банківський переказ</option>
          </select>
          <button className="primary-btn"><Plus size={17} />Додати оплату</button>
        </form>
        <div className="panel">
          <h2>Журнал оплат</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Замовлення</th><th>Клієнт</th><th>Сума</th><th>Метод</th><th>Дата</th></tr></thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>#{payment.orderId}</td>
                    <td>{payment.customerName}</td>
                    <td>{money(payment.amount)}</td>
                    <td>{payment.method}</td>
                    <td>{new Date(payment.createdAt).toLocaleDateString('uk-UA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
