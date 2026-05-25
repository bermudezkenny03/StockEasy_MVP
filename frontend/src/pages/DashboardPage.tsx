import { useEffect, useMemo, useState } from 'react';
import { productService, movementService } from '../api';
import { Icon } from '../components/Icons';
import { useAuth } from '../hooks';
import { Movement, MovementType, Product } from '../types';

type DashboardState = {
  products: Product[];
  movements: Movement[];
};

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('es-CO');

const movementLabels: Record<MovementType, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  ajuste: 'Ajuste',
};

function formatDate(value: string | undefined): string {
  if (!value) {
    return 'Sin fecha';
  }

  return new Date(value).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
  });
}

function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<DashboardState>({ products: [], movements: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    setLoading(true);
    setError(null);

    Promise.all([productService.fetchAll(token), movementService.fetchAll(token)])
      .then(([products, movements]) => {
        setData({ products, movements });
      })
      .catch((requestError) => {
        setData({ products: [], movements: [] });
        setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar el dashboard');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const summary = useMemo(() => {
    const lowStockProducts = data.products
      .filter((product) => product.quantity <= product.min_stock)
      .sort((a, b) => a.quantity - b.quantity);
    const totalValue = data.products.reduce((sum, product) => sum + product.quantity * product.price, 0);
    const totalUnits = data.products.reduce((sum, product) => sum + product.quantity, 0);
    const categories = new Set(data.products.map((product) => product.category).filter(Boolean));
    const recentMovements = data.movements.slice(0, 6);
    const stockHealth =
      data.products.length === 0
        ? 0
        : Math.round(((data.products.length - lowStockProducts.length) / data.products.length) * 100);

    return {
      categories: categories.size,
      lowStockProducts,
      recentMovements,
      stockHealth,
      totalUnits,
      totalValue,
    };
  }, [data]);

  if (loading) {
    return <div className="loading">Cargando dashboard...</div>;
  }

  return (
    <section className="dashboard">
      <div className="dashboard-hero">
        <div>
          <span className="section-kicker">Resumen general</span>
          <h2>Inventario bajo control</h2>
          <p>Vista rapida de stock, valor acumulado, alertas y ultimos movimientos.</p>
        </div>
        <div className="health-widget">
          <span>Salud del stock</span>
          <strong>{summary.stockHealth}%</strong>
        </div>
      </div>

      {error && (
        <div className="inline-alert">
          <Icon name="AlertTriangle" size={18} />
          {error}
        </div>
      )}

      <div className="dashboard-metrics">
        <article className="metric-card">
          <div className="metric-icon">
            <Icon name="Box" size={22} />
          </div>
          <div>
            <p className="metric-label">Productos</p>
            <strong className="metric-value">{numberFormatter.format(data.products.length)}</strong>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon success">
            <Icon name="Chart" size={22} />
          </div>
          <div>
            <p className="metric-label">Unidades</p>
            <strong className="metric-value">{numberFormatter.format(summary.totalUnits)}</strong>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon warning">
            <Icon name="AlertTriangle" size={22} />
          </div>
          <div>
            <p className="metric-label">Alertas</p>
            <strong className="metric-value">{numberFormatter.format(summary.lowStockProducts.length)}</strong>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon accent">
            <Icon name="Dollar" size={22} />
          </div>
          <div>
            <p className="metric-label">Valor</p>
            <strong className="metric-value compact">{currencyFormatter.format(summary.totalValue)}</strong>
          </div>
        </article>
      </div>

      <div className="dashboard-content-grid">
        <article className="dashboard-card stock-card">
          <div className="card-title-row">
            <div>
              <span className="section-kicker">Reposicion</span>
              <h3>Productos criticos</h3>
            </div>
            <span className="count-badge">{summary.categories} categorias</span>
          </div>

          {summary.lowStockProducts.length === 0 ? (
            <div className="empty-state compact">
              <Icon name="Shield" size={28} />
              <p>No hay productos bajo el minimo.</p>
            </div>
          ) : (
            <div className="stock-list">
              {summary.lowStockProducts.slice(0, 5).map((product) => {
                const max = Math.max(product.min_stock, 1);
                const percent = Math.min(100, Math.round((product.quantity / max) * 100));

                return (
                  <div key={product.id} className="stock-row">
                    <div className="stock-row-main">
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.code}</span>
                      </div>
                      <span className="badge-warning">
                        {product.quantity}/{product.min_stock}
                      </span>
                    </div>
                    <div className="stock-bar" aria-hidden="true">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="dashboard-card movement-card">
          <div className="card-title-row">
            <div>
              <span className="section-kicker">Actividad</span>
              <h3>Ultimos movimientos</h3>
            </div>
            <Icon name="TrendingUp" size={22} />
          </div>

          {summary.recentMovements.length === 0 ? (
            <div className="empty-state compact">
              <Icon name="Activity" size={28} />
              <p>No hay movimientos registrados.</p>
            </div>
          ) : (
            <div className="movement-timeline">
              {summary.recentMovements.map((movement) => (
                <div key={movement.id} className="movement-row">
                  <span className={`movement-dot ${movement.type}`} />
                  <div>
                    <strong>{movement.product_name || 'Producto'}</strong>
                    <span>
                      {formatDate(movement.created_at || movement.date)} - {movementLabels[movement.type]}
                    </span>
                  </div>
                  <strong className="movement-qty">{movement.quantity}</strong>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export default DashboardPage;
