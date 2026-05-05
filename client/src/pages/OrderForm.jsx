import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Save } from 'lucide-react';
import { api, money } from '../api/client.js';

const emptyItem = { resourceId: '', quantity: 1, price: 0 };

export default function OrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [resources, setResources] = useState([]);
  const [form, setForm] = useState({ customerId: '', deadline: '', comment: '', items: [emptyItem] });
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/customers'), api('/resources')]).then(async ([c, r]) => {
      setCustomers(c);
      setResources(r);
      if (id) {
        const order = await api(`/orders/${id}`);
        setForm({
          customerId: order.customerId,
          deadline: order.deadline ? order.deadline.slice(0, 10) : '',
          comment: order.comment || '',
          items: order.items.map((item) => ({ resourceId: item.resourceId, quantity: item.quantity, price: item.price }))
        });
      }
    }).catch((err) => setError(err.message));
  }, [id]);

  const total = useMemo(
    () => form.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0), 0),
    [form.items]
  );

  function changeItem(index, patch) {
    const items = [...form.items];
    items[index] = { ...items[index], ...patch };
    if (patch.resourceId) {
      const resource = resources.find((item) => Number(item.id) === Number(patch.resourceId));
      items[index].price = resource?.price || 0;
    }
    setForm({ ...form, items });
  }

  function removeItem(index) {
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const payload = { ...form, items: form.items.map((item) => ({ ...item, resourceId: Number(item.resourceId), quantity: Number(item.quantity), price: Number(item.price) })) };
      const saved = id
        ? await api(`/orders/${id}`, { method: 'PUT', body: payload })
        : await api('/orders', { method: 'POST', body: payload });
      navigate(`/orders/${saved.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Замовлення</span>
          <h1>{id ? 'Редагування замовлення' : 'Нове замовлення'}</h1>
        </div>
        <Link className="secondary-btn" to="/orders">Назад</Link>
      </div>
      {error && <div className="alert">{error}</div>}
      <form className="panel form-grid" onSubmit={submit}>
        <div className="form-row">
          <label>
            Клієнт
            <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Виберіть клієнта</option>
              {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.fullName}</option>)}
            </select>
          </label>
          <label>
            Дедлайн
            <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </label>
        </div>
        <textarea placeholder="Коментар" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
        <h2>Ресурси замовлення</h2>
        {form.items.map((item, index) => {
          const resource = resources.find((r) => Number(r.id) === Number(item.resourceId));
          const available = Number(resource?.availableQuantity ?? 0);
          const notEnough = resource && Number(item.quantity) > available;
          return (
            <div className="item-row" key={index}>
              <select value={item.resourceId} onChange={(e) => changeItem(index, { resourceId: e.target.value })}>
                <option value="">Ресурс</option>
                {resources.map((resource) => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name} · доступно {resource.availableQuantity} {resource.unit}
                  </option>
                ))}
              </select>
              <input type="number" min="0.01" step="0.01" value={item.quantity} onChange={(e) => changeItem(index, { quantity: e.target.value })} />
              <input type="number" min="0" step="0.01" value={item.price} onChange={(e) => changeItem(index, { price: e.target.value })} />
              <strong>{money(Number(item.quantity) * Number(item.price))}</strong>
              <button type="button" title="Видалити позицію" onClick={() => removeItem(index)}><Minus size={16} /></button>
              {notEnough && <span className="warning-text">Недостатньо: доступно {available}</span>}
            </div>
          );
        })}
        <div className="toolbar">
          <button type="button" className="secondary-btn" onClick={() => setForm({ ...form, items: [...form.items, emptyItem] })}>
            <Plus size={16} />Додати ресурс
          </button>
          <strong>Разом: {money(total)}</strong>
        </div>
        <button className="primary-btn"><Save size={17} />Зберегти замовлення</button>
      </form>
    </section>
  );
}
