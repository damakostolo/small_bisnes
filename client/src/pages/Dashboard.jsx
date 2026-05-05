import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardList, CreditCard, Timer } from 'lucide-react';
import { api, money } from '../api/client.js';
import MiniChart from '../components/MiniChart.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <div className="muted">Завантаження головної панелі...</div>;

  const cards = [
    { label: 'Усього замовлень за місяць', value: data.ordersThisMonth, icon: ClipboardList },
    { label: 'Активні замовлення', value: data.activeOrders, icon: Timer },
    { label: 'Виконані замовлення', value: data.completedOrders, icon: CheckCircle2 },
    { label: 'Дохід', value: money(data.revenue), icon: CreditCard },
    { label: 'Критичні ресурси', value: data.lowStockResources, icon: AlertTriangle }
  ];

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Головна панель системи</h1>
        </div>
      </div>
      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="stat-card" key={card.label}>
              <Icon size={22} />
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </article>
          );
        })}
      </div>
      <section className="section-band">
        <div className="section-title">
          <h2>Динаміка замовлень за останні 30 днів</h2>
        </div>
        <MiniChart data={data.dynamics} />
      </section>
    </section>
  );
}
