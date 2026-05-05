import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, labels } from '../api/client.js';

const empty = { name: '', email: '', password: '', role: 'manager' };

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function load() {
    setUsers(await api('/users'));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      await api('/users', { method: 'POST', body: form });
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm('Видалити користувача?')) return;
    try {
      await api(`/users/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Користувачі</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="two-col">
        <form className="panel form-grid" onSubmit={submit}>
          <h2>Новий користувач</h2>
          <input placeholder="Імʼя" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Пароль" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {Object.entries(labels.roles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button className="primary-btn"><Plus size={17} />Додати</button>
        </form>
        <div className="panel">
          <table>
            <thead><tr><th>Імʼя</th><th>Email</th><th>Роль</th><th></th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{labels.roles[user.role]}</td>
                  <td className="actions"><button onClick={() => remove(user.id)}><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
