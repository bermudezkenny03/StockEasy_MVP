import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { useAuth, useNotification } from '../hooks';

function LoginPage() {
  const [email, setEmail] = useState('admin@stockeasy.com');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const { error: showError } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Error al iniciar sesion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-card-top">
          <div className="login-brand auth">
            <div className="login-brand-mark">
              <Icon name="Box" size={24} />
            </div>
            <div>
              <span>StockEasy</span>
              <small>Inventario profesional</small>
            </div>
          </div>

          <div className="login-status">
            <Icon name="Shield" size={15} />
            Seguro
          </div>
        </div>

        <div className="login-panel-header">
          <span className="section-kicker">Acceso administrativo</span>
          <h1 id="login-title">Bienvenido</h1>
          <p>Ingresa tus credenciales para continuar.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="field">
            <span>Correo electronico</span>
            <div className="field-control">
              <Icon name="User" size={18} />
              <input
                type="email"
                placeholder="admin@stockeasy.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={loading}
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="field">
            <span>Contrasena</span>
            <div className="field-control password-control">
              <Icon name="Lock" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contrasena"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={loading}
                autoComplete="current-password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Ocultar contrasena' : 'Mostrar contrasena'}
                title={showPassword ? 'Ocultar contrasena' : 'Mostrar contrasena'}
              >
                <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={17} />
              </button>
            </div>
          </label>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Validando...' : 'Iniciar sesion'}
          </button>
        </form>

        <div className="login-demo">
          <span>Usuario demo</span>
          <strong>admin@stockeasy.com</strong>
          <small>Clave: 123456</small>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
