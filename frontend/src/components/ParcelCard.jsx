import { ArrowUpRight, MapPin, Package, Weight } from 'lucide-react';

const colors = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' };

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, originHub, createdAt }) {
  return <article className="parcel-card">
    <div className="parcel-top"><div className="parcel-icon"><Package size={21}/></div><div className="parcel-title"><span className="eyebrow">Tracking ID</span><strong>{trackingId}</strong></div><span className={`status status-${colors[status] || 'grey'}`}>{status?.replaceAll('-', ' ')}</span></div>
    <div className="parcel-route"><div><span className="eyebrow">FROM</span><strong>{originHub?.city || 'Origin hub'}</strong><small>{originHub?.name || 'SwiftParcel'}</small></div><span className="route-line"><ArrowUpRight size={19}/></span><div><span className="eyebrow">TO</span><strong>{destinationCity}</strong><small>Destination city</small></div></div>
    <div className="parcel-bottom"><span><Weight size={16}/> {weightKg} kg</span><span><MapPin size={16}/> {serviceType === 'express' ? <b className="express-tag">EXPRESS</b> : 'Standard'}</span><strong>₹{charge}</strong>{status === 'booked' && <button className="cancel-link" onClick={() => onCancel(trackingId)}>Cancel</button>}</div>
    {createdAt && <small className="parcel-date">Booked {new Date(createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small>}
  </article>;
}
