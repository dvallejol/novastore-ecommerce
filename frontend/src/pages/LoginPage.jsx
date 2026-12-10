import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      if (esRegistro) {
        const res = await api.registro({ nombre, email, password });
        iniciarSesion(res.usuario);
        navigate('/');
      } else {
        const res = await api.login({ email, password });
        iniciarSesion(res.usuario);
        navigate(res.usuario.rol_id === 1 ? '/admin' : '/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '440px', paddingTop: '3rem', paddingBottom: '3rem' }}>
      <div className="card" style={{ padding: '2rem', gap: '1.25rem' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.35rem' }}>
            {esRegistro
              ? 'Regístrate en NovaStore para gestionar tus pedidos'
              : 'Ingresa con tus credenciales de cliente o administrador'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {esRegistro && (
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nombre completo</label>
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
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Correo electrónico</label>
            <input
              type="email"
              required
              className="input"
              placeholder="admin@novastore.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Contraseña</label>
            <input
              type="password"
              required
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={cargando} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            {esRegistro ? <UserPlus size={18} /> : <LogIn size={18} />}
            {cargando ? 'Procesando...' : esRegistro ? 'Registrarme' : 'Entrar'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#475569' }}>
          {esRegistro ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <button
            type="button"
            onClick={() => {
              setEsRegistro(!esRegistro);
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {esRegistro ? 'Inicia sesión' : 'Regístrate aquí'}
          </button>
        </div>
      </div>
    </div>
  );
}