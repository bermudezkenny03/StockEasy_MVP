import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks';
import { Icon, IconName } from './Icons';

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

type NavItem = {
  to: string;
  label: string;
  icon: IconName;
};

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Inicio', icon: 'Home' },
  { to: '/productos', label: 'Productos', icon: 'Box' },
  { to: '/movimientos', label: 'Movimientos', icon: 'Activity' },
  { to: '/alertas', label: 'Alertas', icon: 'AlertTriangle' },
  { to: '/reportes', label: 'Reportes', icon: 'FileText' },
];

function Sidebar({ open, onClose }: SidebarProps) {
  const { logout } = useAuth();

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand sidebar-brand">
        <div className="brand-icon">SE</div>
        <div>
          <h2>StockEasy</h2>
          <p>MVP profesional</p>
        </div>
        <button className="icon-button sidebar-close" type="button" aria-label="Cerrar menu" onClick={onClose}>
          <Icon name="Close" size={18} />
        </button>
      </div>

      <nav className="nav" aria-label="Principal">
        {navItems.map((item) => (
          <NavLink key={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} to={item.to}>
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <button className="btn-secondary sidebar-logout" type="button" onClick={logout}>
        <Icon name="LogOut" size={18} />
        Cerrar sesion
      </button>
    </aside>
  );
}

export default Sidebar;
