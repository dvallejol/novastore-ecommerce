import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, UserPlus, Cpu } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      if (esRegistro) {
        const res = await api.registro({ nombre, email, password });
        iniciarSesion(res.usuario, res.token);
        navigate(redirectUrl || '/');
      } else {
        const res = await api.login({ email, password });
        iniciarSesion(res.usuario, res.token);
        if (redirectUrl) {
          navigate(redirectUrl);
        } else {
          navigate(res.usuario.rol_id === 1 ? '/admin' : '/');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '450px', paddingTop: '3.5rem', paddingBottom: '4rem' }}>
      <div className="card" style={{ padding: '2.25rem', gap: '1.35rem', borderColor: 'var(--border-glow)' }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
          <div className="brand-icon" style={{ padding: '0.65rem' }}>
            <Cpu size={26} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
            {esRegistro ? 'Crear Cuenta NovaStore' : 'Acceso a NovaStore'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            {esRegistro
              ? 'Regístrate para realizar seguimiento en vivo a tus compras'
              : 'Ingresa como cliente o administrador del inventario'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {esRegistro && (
            <div>
              <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Nombre completo
              </label>
              <input
                type="text"
                required
                className="input"
                placeholder="Ej. Johanna Camacho"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Correo electrónico
            </label>
            <input
              type="email"
              required
              className="input"
              placeholder="cliente@novastore.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Contraseña
            </label>
            <input
              type="password"
              required
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={cargando} className="btn btn-cyan" style={{ marginTop: '0.4rem' }}>
            {esRegistro ? <UserPlus size={18} /> : <LogIn size={18} />}
            {cargando ? 'Autenticando...' : esRegistro ? 'Crear mi cuenta' : 'Ingresar ahora'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          {esRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta todavía?'}{' '}
          <button
            type="button"
            onClick={() => {
              setEsRegistro(!esRegistro);
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#22d3ee',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {esRegistro ? 'Inicia sesión' : 'Regístrate gratis'}
          </button>
        </div>
      </div>
    </div>
  );
}