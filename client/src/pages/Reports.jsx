import { useEffect, useState } from 'react';
import { api, money } from '../api/client.js';
import MiniChart from '../components/MiniChart.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Reports() {
  const [period, setPeriod] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    to: new Date().toISOString().slice(0, 10)
  });
  const [data, setData] = useState({ summary: null, dynamics: [], popular: [], lowStock: [] });
  const [error, setError] = useState('');

  async function load() {
    const params = new URLSearchParams(period).toString();
    const [summary, dynamics, popular, lowStock] = await Promise.all([
      api(`/reports/summary?${params}`),
      api(`/reports/orders-dynamics?${params}`),
      api('/reports/popular-resources'),
      api('/reports/low-stock')
    ]);
    setData({ summary, dynamics, popular, lowStock });
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Аналітика</span>
          <h1>Звіти</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="panel">
        <div className="toolbar">
          <input type="date" value={period.from} onChange={(e) => setPeriod({ ...period, from: e.target.value })} />
          <input type="date" value={period.to} onChange={(e) => setPeriod({ ...period, to: e.target.value })} />
          <button className="primary-btn" onClick={load}>Сформувати</button>
        </div>
        {data.summary && (
          <div className="stats-grid compact">
            <article className="stat-card"><span>Замовлень за період</span><strong>{data.summary.ordersCount}</strong></article>
            <article className="stat-card"><span>Сума виконаних</span><strong>{money(data.summary.completedOrdersAmount)}</strong></article>
            <article className="stat-card"><span>Отримано оплат</span><strong>{money(data.summary.paidRevenue)}</strong></article>
            <article className="stat-card"><span>Активних замовлень</span><strong>{data.summary.activeOrders.length}</strong></article>
          </div>
        )}
      </div>
      <div className="panel">
        <h2>Динаміка замовлень</h2>
        <MiniChart data={data.dynamics} />
      </div>
      <div className="two-col">
        <div className="panel">
          <h2>Найпопулярніші ресурси</h2>
          <table>
            <thead><tr><th>Ресурс</th><th>Кількість</th><th>Сума</th></tr></thead>
            <tbody>
              {data.popular.map((item) => (
                <tr key={item.id}><td>{item.name}</td><td>{item.usedQuantity}</td><td>{money(item.totalAmount)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h2>Критичні залишки</h2>
          <table>
            <thead><tr><th>Ресурс</th><th>Кількість</th><th>Мінімум</th></tr></thead>
            <tbody>
              {data.lowStock.map((item) => (
                <tr key={item.id} className="low-stock"><td>{item.name}</td><td>{item.quantity}</td><td>{item.minQuantity}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {data.summary && (
        <div className="panel">
          <h2>Активні замовлення</h2>
          <table>
            <thead><tr><th>ID</th><th>Клієнт</th><th>Статус</th><th>Сума</th></tr></thead>
            <tbody>
              {data.summary.activeOrders.map((order) => (
                <tr key={order.id}><td>#{order.id}</td><td>{order.customerName}</td><td><StatusBadge value={order.status} /></td><td>{money(order.totalAmount)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
