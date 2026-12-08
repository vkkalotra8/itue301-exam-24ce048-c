import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck, PackageSearch, Truck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
export default function AgentPanel() {
  const { token, logout } = useAuth(); const navigate = useNavigate();
  const [parcels, setParcels] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busyId, setBusyId] = useState('');
  useEffect(() => { let active = true; api('/parcels/agent', { token }).then(data => { if (active) setParcels(data.parcels); }).catch(err => { if (!active) return; if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [token, logout, navigate]);
  async function advance(parcel) {
    const nextStatus = FLOW[FLOW.indexOf(parcel.status) + 1]; if (!nextStatus) return;
    setBusyId(parcel._id); setError('');
    try { const data = await api(`/parcels/${parcel._id}/status`, { token, method: 'PATCH', body: JSON.stringify({ status: nextStatus }) }); setParcels(current => current.map(item => item._id === parcel._id ? { ...item, ...data.parcel } : item).filter(item => item.status !== 'delivered')); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); } finally { setBusyId(''); }
  }
  return <div className="page-shell"><div className="container"><div className="page-heading"><div><span className="section-kicker">DELIVERY OPERATIONS</span><h1>Agent panel</h1><p>Move each parcel to its next delivery milestone.</p></div><div className="heading-icon"><Truck size={28}/></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}{loading ? <div className="loading-page"><span className="spinner"/> Loading agent tools…</div> : parcels.length ? <div className="agent-list">{parcels.map(parcel => <article className="surface agent-row" key={parcel._id}><div className="agent-row-icon"><PackageSearch size={20}/></div><div><strong>{parcel.trackingId}</strong><p>{parcel.originHubId?.city || 'Origin'} → {parcel.destinationCity} · {parcel.weightKg} kg</p></div><span className="status status-blue">{parcel.status.replaceAll('-', ' ')}</span><button className="secondary-button" disabled={busyId === parcel._id} onClick={() => advance(parcel)}>{busyId === parcel._id ? 'Updating…' : `Mark ${FLOW[FLOW.indexOf(parcel.status) + 1]?.replaceAll('-', ' ')}`}</button></article>)}</div> : <div className="empty-state"><CircleCheck size={39}/><h2>All caught up.</h2><p>No active parcels need an update right now.</p></div>}
  </div></div>;
}
