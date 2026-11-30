import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { getRuntimeEnv } from '../config/env';

export function LoginPage() {
  const { isAuthenticated, isLoading, login, register } = useAuth();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) return <Navigate to="/optimize" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      notify({ type: 'error', title: 'Validación', message: 'Ingresa un correo electrónico válido.' });
      return;
    }
    if (password.length < (mode === 'register' ? 6 : 1)) {
      notify({ type: 'error', title: 'Validación', message: mode === 'register' ? 'La contraseña debe tener al menos 6 caracteres.' : 'Ingresa tu contraseña.' });
      return;
    }
    if (mode === 'register' && !nombre.trim()) {
      notify({ type: 'error', title: 'Validación', message: 'Ingresa tu nombre.' });
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') await login({ email, password });
      else await register({ email, nombre, password });
      navigate('/optimize', { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No fue posible iniciar sesión.';
      notify({ type: 'error', title: 'Acceso', message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-card">
        <div className="brand login-brand"><span className="brand-mark">P</span><strong>Pathfinder</strong></div>
        <h1>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h1>
        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Iniciar Sesión</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Crear Cuenta</button>
        </div>
        <form onSubmit={(event) => void submit(event)} className="form-stack">
          {mode === 'register' && <label>Nombre<input value={nombre} onChange={(event) => setNombre(event.target.value)} autoComplete="name" /></label>}
          <label>Correo electrónico<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
          <label>Contraseña<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          <button type="submit" className="button primary" disabled={submitting}>{submitting ? 'Procesando...' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}</button>
        </form>
        {getRuntimeEnv().useMocks && (
          <div className="quick-access">
            <strong>Acceso rápido</strong>
            <button type="button" onClick={() => { setEmail('admin@pathfinder.cl'); setPassword('admin123'); }}>
              <span>Admin</span><small>admin@pathfinder.cl / admin123</small>
            </button>
            <button type="button" onClick={() => { setEmail('user@pathfinder.cl'); setPassword('user123'); }}>
              <span>Usuario</span><small>user@pathfinder.cl / user123</small>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
