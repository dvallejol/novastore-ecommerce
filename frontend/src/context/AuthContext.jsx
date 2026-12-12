import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('novastore_user');
    return guardado ? JSON.parse(guardado) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('novastore_token') || null;
  });

  const iniciarSesion = (datosUsuario, jwtToken = null) => {
    setUsuario(datosUsuario);
    localStorage.setItem('novastore_user', JSON.stringify(datosUsuario));
    if (jwtToken) {
      setToken(jwtToken);
      localStorage.setItem('novastore_token', jwtToken);
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem('novastore_user');
    localStorage.removeItem('novastore_token');
  };

  const esAdmin = usuario?.rol_id === 1;

  return (
    <AuthContext.Provider value={{ usuario, token, esAdmin, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);