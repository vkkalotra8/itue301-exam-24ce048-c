import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './styles.css';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

createRoot(document.getElementById('root')).render(<React.StrictMode><AuthProvider><BrowserRouter>
  <NavBar/><main><Routes>
    <Route path="/" element={<LoginPage/>}/>
    <Route element={<ProtectedRoute/>}><Route path="/book" element={<BookParcelPage/>}/><Route path="/my-parcels" element={<MyParcelsPage/>}/></Route>
    <Route element={<ProtectedRoute role="agent"/>}><Route path="/agent" element={<Suspense fallback={<div className="loading-page">Loading agent tools…</div>}><AgentPanel/></Suspense>}/></Route>
    <Route path="*" element={<div className="container not-found"><h1>That page is on another route.</h1><a href="/">Go home</a></div>}/>
  </Routes></main>
</BrowserRouter></AuthProvider></React.StrictMode>);
