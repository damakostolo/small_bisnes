import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { api, money } from '../api/client.js';

const empty = { name: '', category: '', unit: 'шт', quantity: 0, reservedQuantity: 0, minQuantity: 0, price: 0, status: 'active' };

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ category: '', status: '' });
  const [error, setError] = useState('');

  async function load() {
    const query = new URLSearchParams(filters).toString();
    setResources(await api(`/resources?${query}`));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [filters.category, filters.status]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const body = {
        ...form,
        quantity: Number(form.quantity),
        reservedQuantity: Number(form.reservedQuantity),
        minQuantity: Number(form.minQuantity),
        price: Number(form.price)
      };
      if (editing) await api(`/resources/${editing}`, { method: 'PUT', body });
      else await api('/resources', { method: 'POST', body });
      setForm(empty);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm('Видалити ресурс?')) return;
    try {
      await api(`/resources/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const categories = [...new Set(resources.map((resource) => resource.category))];

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Склад</span>
          <h1>Ресурси</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="two-col">
        <form className="panel form-grid" onSubmit={submit}>
          <h2>{editing ? 'Редагування ресурсу' : 'Новий ресурс'}</h2>
          <input placeholder="Назва" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Категорія" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input placeholder="Одиниця" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <div className="form-row">
            <input type="number" step="0.01" placeholder="Кількість" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <input type="number" step="0.01" placeholder="Резерв" value={form.reservedQuantity} onChange={(e) => setForm({ ...form, reservedQuantity: e.target.value })} />
          </div>
          <div className="form-row">
            <input type="number" step="0.01" placeholder="Мін. залишок" value={form.minQuantity} onChange={(e) => setForm({ ...form, minQuantity: e.target.value })} />
            <input type="number" step="0.01" placeholder="Ціна" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>
          <button className="primary-btn"><Plus size={17} />{editing ? 'Зберегти' : 'Додати'}</button>
        </form>
        <div className="panel">
          <div className="toolbar">
            <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
              <option value="">Усі категорії</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">Усі статуси</option>
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Ресурс</th><th>К-сть</th><th>Резерв</th><th>Доступно</th><th>Ціна</th><th></th></tr></thead>
              <tbody>
                {resources.map((resource) => (
                  <tr key={resource.id} className={resource.quantity <= resource.minQuantity ? 'low-stock' : ''}>
                    <td>{resource.name}<small>{resource.category}</small></td>
                    <td>{resource.quantity} {resource.unit}</td>
                    <td>{resource.reservedQuantity}</td>
                    <td>{resource.availableQuantity}</td>
                    <td>{money(resource.price)}</td>
                    <td className="actions">
                      <button title="Редагувати" onClick={() => { setEditing(resource.id); setForm(resource); }}><Edit2 size={16} /></button>
                      <button title="Видалити" onClick={() => remove(resource.id)}><Trash2 size={16} /></button>
                    </td>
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
