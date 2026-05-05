import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';

const empty = { fullName: '', phone: '', email: '', address: '', notes: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setCustomers(await api(`/customers?search=${encodeURIComponent(search)}`));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (editing) {
        await api(`/customers/${editing}`, { method: 'PUT', body: form });
      } else {
        await api('/customers', { method: 'POST', body: form });
      }
      setForm(empty);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(customer) {
    setEditing(customer.id);
    setForm(customer);
  }

  async function remove(id) {
    if (!confirm('Видалити клієнта?')) return;
    await api(`/customers/${id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">CRM</span>
          <h1>Клієнти</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="two-col">
        <form className="panel form-grid" onSubmit={submit}>
          <h2>{editing ? 'Редагування клієнта' : 'Новий клієнт'}</h2>
          <input placeholder="ПІБ або назва" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input placeholder="Телефон" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Адреса" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <textarea placeholder="Нотатки" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="primary-btn"><Plus size={17} />{editing ? 'Зберегти' : 'Додати'}</button>
        </form>
        <div className="panel">
          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Пошук за імʼям, телефоном або email" />
            </div>
            <button className="secondary-btn" onClick={load}>Знайти</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Клієнт</th><th>Телефон</th><th>Email</th><th></th></tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td><Link to={`/customers/${customer.id}`}>{customer.fullName}</Link></td>
                    <td>{customer.phone}</td>
                    <td>{customer.email}</td>
                    <td className="actions">
                      <button title="Редагувати" onClick={() => edit(customer)}><Edit2 size={16} /></button>
                      <button title="Видалити" onClick={() => remove(customer.id)}><Trash2 size={16} /></button>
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
