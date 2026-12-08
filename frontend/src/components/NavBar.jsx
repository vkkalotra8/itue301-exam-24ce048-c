import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowRight, Box, LogOut, PackagePlus, Route } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="site-header"><div className="nav-wrap">
    <Link className="brand" to={customer ? '/my-parcels' : '/'}><span className="brand-icon"><Box size={19}/></span><span>Swift<span>Parcel</span></span></Link>
    <nav aria-label="Primary navigation">
      {customer?.role === 'customer' && <><NavLink to="/book"><PackagePlus size={17}/> Book parcel</NavLink><NavLink to="/my-parcels"><Route size={17}/> My parcels</NavLink></>}
      {role === 'agent' && <NavLink to="/agent"><Route size={17}/> Agent panel</NavLink>}
    </nav>
    <div className="nav-right">{customer ? <><span className="nav-user">Hi, {customer.name.split(' ')[0]}</span><button className="text-button" onClick={() => { logout(); navigate('/'); }}><LogOut size={16}/> Sign out</button></> : <Link className="nav-cta" to="/">Get started <ArrowRight size={16}/></Link>}</div>
  </div></header>;
}
