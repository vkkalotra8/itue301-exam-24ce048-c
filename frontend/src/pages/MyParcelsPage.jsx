import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, PackageOpen, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const filters = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
export default function MyParcelsPage() {
  const { token, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [actionError, setActionError] = useState('');
  useEffect(() => { let active = true; api('/parcels/my', { token }).then(data => { if (active) setParcels(data.parcels); }).catch(err => { if (!active) return; if (err.status === 401) { logout(); navigate('/'); } else setError('Unable to load your parcels. Please try again.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [token, logout, navigate]);
  const visible = useMemo(() => filter === 'All' ? parcels : parcels.filter(parcel => parcel.status === filter), [parcels, filter]);
  async function cancel(trackingId) {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel || !window.confirm(`Cancel parcel ${trackingId}?`)) return;
    setActionError('');
    try { const data = await api(`/parcels/${parcel._id}/cancel`, { token, method: 'PATCH' }); setParcels(current => current.map(item => item._id === parcel._id ? { ...item, ...data.parcel } : item)); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setActionError(err.message); }
  }
  return <div className="page-shell"><div className="container"><div className="page-heading"><div><span className="section-kicker">YOUR DELIVERY SPACE</span><h1>My parcels</h1><p>Welcome back, {customer?.name?.split(' ')[0]}. Every journey, all in one place.</p></div><Link className="primary-button" to="/book">Book a parcel <ArrowRight size={18}/></Link></div>
    <div className="list-toolbar"><div><strong>{parcels.length}</strong><span>total parcels</span></div><label className="filter-control"><SlidersHorizontal size={17}/><span>Filter by status</span><select value={filter} onChange={event => setFilter(event.target.value)}>{filters.map(option => <option key={option} value={option}>{option === 'All' ? 'All statuses' : option.replaceAll('-', ' ')}</option>)}</select></label></div>
    {actionError && <p className="form-error" role="alert">{actionError}</p>}
    {loading ? <div className="loading-page" role="status"><span className="spinner"/> Loading your parcels…</div> : error ? <div className="empty-state"><PackageOpen size={36}/><h2>{error}</h2><button className="secondary-button" onClick={() => window.location.reload()}>Try again</button></div> : visible.length ? <div className="parcel-grid">{visible.map(parcel => <ParcelCard key={parcel._id} {...parcel} originHub={parcel.originHubId} onCancel={cancel}/>)}</div> : <div className="empty-state"><PackageOpen size={39}/><h2>{parcels.length ? 'No parcels match this filter.' : 'No parcels yet.'}</h2><p>{parcels.length ? 'Try another status to see more deliveries.' : 'Your first delivery starts with a quick booking.'}</p>{!parcels.length && <Link className="primary-button" to="/book">Book your first parcel <ArrowRight size={18}/></Link>}</div>}
  </div></div>;
}
