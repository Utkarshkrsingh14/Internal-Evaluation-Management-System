import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'EVALUATOR', adminCode: '' });
  const [error, setError] = useState('');

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'ADMIN' ? '/admin' : '/evaluator');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="card" style={{ maxWidth: 400, margin: '0 auto' }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={update} required />
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={update} required />
        <label>Password (min 6 chars)</label>
        <input name="password" type="password" value={form.password} onChange={update} required />
        <label>Role</label>
        <select name="role" value={form.role} onChange={update}>
          <option value="EVALUATOR">Evaluator</option>
          <option value="ADMIN">Admin</option>
        </select>
        {form.role === 'ADMIN' && (
          <>
            <label>Admin signup code</label>
            <input name="adminCode" value={form.adminCode} onChange={update} required />
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button type="submit">Register</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}