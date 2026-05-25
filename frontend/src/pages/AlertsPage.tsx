import { useCallback, useEffect, useState } from 'react';
import { productService } from '../api';
import { Icon } from '../components/Icons';
import { useAuth } from '../hooks';
import { Product } from '../types';

function AlertsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await productService.fetchAll(token);
      setProducts(data.filter((product) => product.quantity <= product.min_stock));
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  return (
    <section className="alerts-section">
      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="alerts-container">
          <h2>Productos por debajo del stock minimo</h2>
          {products.length === 0 ? (
            <div className="empty-state">
              <Icon name="Shield" size={28} />
              <p>No hay alertas por ahora. Tu inventario esta en orden.</p>
            </div>
          ) : (
            <div className="alerts-grid">
              {products.map((product) => (
                <div key={product.id} className="alert-card">
                  <div className="alert-header">
                    <h3>{product.name}</h3>
                    <span className="badge-warning">Alerta</span>
                  </div>
                  <p className="alert-code">Codigo: {product.code}</p>
                  <p className="alert-category">Categoria: {product.category}</p>
                  <div className="alert-stock">
                    <p>
                      Stock actual: <strong>{product.quantity}</strong>
                    </p>
                    <p>
                      Stock minimo: <strong>{product.min_stock}</strong>
                    </p>
                    <p className="alert-deficit">Deficit: {product.min_stock - product.quantity} unidades</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default AlertsPage;
