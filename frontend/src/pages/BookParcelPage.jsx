import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, PackagePlus, Truck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  useEffect(() => { let active = true; api('/hubs').then(data => { if (active) setHubs(data.hubs.filter(hub => hub.isOperational)); }).catch(() => { if (active) setError('Unable to load hubs. Please refresh and try again.'); }).finally(() => { if (active) setLoadingHubs(false); }); return () => { active = false; }; }, []);
  const weight = Number(form.weightKg);
  const estimate = weight >= 0.1 && weight <= 30 ? Math.round((50 + 20 * weight) * (form.serviceType === 'express' ? 1.5 : 1)) : null;
  const update = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const data = await api('/parcels', { token, method: 'POST', body: JSON.stringify({ ...form, weightKg: Number(form.weightKg) }) });
      setTrackingId(data.parcel.trackingId);
    } catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); } finally { setSubmitting(false); }
  }
  return <div className="page-shell"><div className="container"><div className="page-heading"><div><span className="section-kicker">SEND WITH CONFIDENCE</span><h1>Book a parcel</h1><p>Tell us where it starts and where it’s going. We’ll take it from there.</p></div><div className="heading-icon"><PackagePlus size={28}/></div></div>
    {trackingId ? <div className="success-panel"><div className="success-icon"><CheckCircle2 size={34}/></div><span className="section-kicker">BOOKING CONFIRMED</span><h2>Your parcel is on its way.</h2><p>Save this tracking ID for your records.</p><strong className="tracking-display">{trackingId}</strong><div><Link className="primary-button" to="/my-parcels">View my parcels <ArrowRight size={18}/></Link><button className="secondary-button" onClick={() => { setTrackingId(''); setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' }); }}>Book another</button></div></div> :
    <div className="booking-layout"><form className="surface booking-form" onSubmit={submit}><div className="form-section-title"><span>01</span><div><h2>Parcel details</h2><p>Just the essentials to get your delivery moving.</p></div></div>
      <label>Origin hub<select name="originHubId" value={form.originHubId} onChange={update} required disabled={loadingHubs}><option value="">{loadingHubs ? 'Loading hubs…' : 'Select an origin hub'}</option>{hubs.map(hub => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}</select></label>
      <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={update} required placeholder="e.g. Mumbai" maxLength="80"/></label>
      <div className="form-grid"><label>Weight (kg)<input type="number" name="weightKg" value={form.weightKg} onChange={update} required min="0.1" max="30" step="0.1" placeholder="e.g. 2.5"/></label><label>Service type<select name="serviceType" value={form.serviceType} onChange={update}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button full" disabled={submitting || loadingHubs || !hubs.length || estimate === null}>{submitting ? 'Booking parcel…' : 'Confirm booking'} <ArrowRight size={18}/></button>
    </form><aside className="booking-aside"><div className="surface estimate-card"><span className="section-kicker">YOUR ESTIMATE</span><div className="estimate-icon"><Truck size={24}/></div><p>Estimated charge</p><strong>{estimate === null ? '₹—' : `₹${estimate}`}</strong><div className="estimate-divider"/><div className="estimate-row"><span>Base fare</span><b>₹50</b></div><div className="estimate-row"><span>Weight charge</span><b>{estimate === null ? '—' : `₹${Math.round(weight * 20)}`}</b></div><div className="estimate-row"><span>Service</span><b>{form.serviceType === 'express' ? 'Express × 1.5' : 'Standard'}</b></div><p className="estimate-note">Final price is calculated on the server when you book.</p></div><div className="aside-tip"><MapPin size={20}/><p>Choose an operational hub near you. You can track progress anytime from My Parcels.</p></div></aside></div>}</div></div>;
}
