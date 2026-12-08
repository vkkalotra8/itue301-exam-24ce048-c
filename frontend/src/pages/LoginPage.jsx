import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPinned, PackageCheck, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { customer, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  if (customer) return <Navigate to={customer.role === 'agent' ? '/agent' : '/my-parcels'} replace/>;
  const update = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      login(data); navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <div className="auth-layout"><section className="auth-story"><div className="story-inner"><span className="hero-kicker"><span/> PARCEL DELIVERY, SIMPLIFIED</span><h1>Every parcel has <em>a journey.</em><br/>Follow yours.</h1><p>Book in moments. Track with confidence. Stay close to every delivery from pickup to doorstep.</p><div className="story-points"><div><PackageCheck/><span><strong>Simple booking</strong><small>One clear flow, no paperwork.</small></span></div><div><MapPinned/><span><strong>Clear tracking</strong><small>Know what happens next.</small></span></div><div><ShieldCheck/><span><strong>Handled with care</strong><small>Reliable updates at every step.</small></span></div></div><div className="story-foot">SWIFTPARCEL <span>·</span> MOVING WHAT MATTERS</div></div></section>
    <section className="auth-side"><div className="auth-panel"><div className="auth-icon"><CheckCircle2 size={27}/></div><span className="eyebrow">WELCOME TO SWIFTPARCEL</span><h2>{mode === 'login' ? 'Good to see you again.' : 'Create your account.'}</h2><p className="muted">{mode === 'login' ? 'Sign in to book and follow your parcels.' : 'Start sending parcels with a few details.'}</p>
      <div className="mode-tabs" role="tablist"><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button></div>
      <form onSubmit={submit}>{mode === 'register' && <><label>Full name<input name="name" value={form.name} onChange={update} required minLength="2" placeholder="Your full name"/></label><label>Phone number <small>(optional)</small><input name="phone" value={form.phone} onChange={update} placeholder="+91 98765 43210"/></label></>}
        <label>Email address<input type="email" name="email" value={form.email} onChange={update} required placeholder="you@example.com"/></label><label>Password<input type="password" name="password" value={form.password} onChange={update} required minLength={mode === 'register' ? 8 : undefined} placeholder="Enter your password"/></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button full" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={18}/></button>
      </form><p className="auth-note">By continuing, you agree to use SwiftParcel responsibly.</p></div></section></div>;
}
