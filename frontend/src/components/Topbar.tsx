import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../hooks';
import { Icon } from './Icons';

const titles: Record<string, string> = {
  '/dashboard': 'Inicio',
  '/productos': 'Productos',
  '/movimientos': 'Movimientos',
  '/alertas': 'Alertas',
  '/reportes': 'Reportes',
};

type TopbarProps = {
  onMenuClick: () => void;
};

function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [title, setTitle] = useState('Inicio');

  useEffect(() => {
    setTitle(titles[location.pathname] || 'StockEasy');
  }, [location.pathname]);

  return (
    <header className="topbar">
      <button className="icon-button menu-button" type="button" aria-label="Abrir menu" onClick={onMenuClick}>
        <Icon name="Menu" size={20} />
      </button>
      <div className="topbar-title">
        <h1>{title}</h1>
        <p>{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div className="topbar-actions">
        <div className="status-pill">
          <span className="dot" />
          Inventario actualizado
        </div>
        <button className="theme-toggle" type="button" onClick={toggleTheme}>
          <Icon name={isDark ? 'Sun' : 'Moon'} size={16} />
          {isDark ? 'Claro' : 'Oscuro'}
        </button>
      </div>
    </header>
  );
}

export default Topbar;
