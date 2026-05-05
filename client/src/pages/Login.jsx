import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setSession } from '../api/client.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: 'admin@business.local', password: 'admin123' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: form });
      setSession(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login-page">
      <form className="login-panel" onSubmit={submit}>
        <div>
          <span className="eyebrow">Кваліфікаційна робота</span>
          <h1>Інформаційна система управління малим бізнесом</h1>
          <p>Клієнти, замовлення, ресурси, оплати і звітність в одному локальному застосунку.</p>
        </div>
        {error && <div className="alert">{error}</div>}
        <label>
          Email
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>
          Пароль
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="primary-btn" type="submit">Увійти</button>
        <small>Тестовий доступ: admin@business.local / admin123</small>
      </form>
    </main>
  );
}
