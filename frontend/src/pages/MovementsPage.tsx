import React, { useCallback, useEffect, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { movementService, productService } from '../api';
import DataTable from '../components/DataTable';
import { Icon } from '../components/Icons';
import { useAuth, useNotification } from '../hooks';
import { Movement, MovementInput, MovementType, Product } from '../types';

const emptyMovement: MovementInput = {
  product_id: 0,
  type: 'entrada',
  quantity: 1,
  note: '',
};

const movementLabels: Record<MovementType, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  ajuste: 'Ajuste',
};

function MovementsPage() {
  const { token } = useAuth();
  const { success: showSuccess, error: showError, confirm: showConfirm } = useNotification();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<MovementInput>(emptyMovement);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [prods, movs] = await Promise.all([productService.fetchAll(token), movementService.fetchAll(token)]);
      setProducts(prods);
      setMovements(movs);
    } catch {
      showError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, [showError, token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || formData.product_id === 0) {
      showError('Selecciona un producto');
      return;
    }

    try {
      await movementService.create(token, formData);
      showSuccess('Movimiento registrado');
      setFormData(emptyMovement);
      await loadData();
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Error al registrar');
    }
  };

  const handleClearAll = async () => {
    if (!(await showConfirm('Limpiar TODO el historial de movimientos?')) || !token) return;

    try {
      await movementService.clearAll(token);
      showSuccess('Historial limpiado');
      await loadData();
    } catch {
      showError('Error al limpiar');
    }
  };

  const movementColumns: ColumnDef<Movement>[] = [
    {
      id: 'created_at',
      header: 'Fecha',
      size: 120,
      accessorFn: (movement) => new Date(movement.created_at).getTime(),
      cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString('es-CO'),
    },
    {
      accessorKey: 'product_name',
      header: 'Producto',
      size: 220,
    },
    {
      accessorKey: 'type',
      header: 'Tipo',
      size: 120,
      cell: ({ row }) => <span className={`badge-type ${row.original.type}`}>{movementLabels[row.original.type]}</span>,
    },
    {
      accessorKey: 'quantity',
      header: 'Cantidad',
      size: 110,
    },
    {
      accessorKey: 'note',
      header: 'Observacion',
      size: 240,
      cell: ({ row }) => row.original.note || '-',
    },
  ];

  return (
    <section className="movements-section">
      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="movements-layout">
          <div className="movement-form-card">
            <h2>Registrar movimiento</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Producto</label>
                <select
                  value={formData.product_id}
                  onChange={(event) => setFormData({ ...formData, product_id: Number(event.target.value) })}
                  required
                >
                  <option value={0}>-- Selecciona un producto --</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock: {product.quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Tipo de movimiento</label>
                <select
                  value={formData.type}
                  onChange={(event) => setFormData({ ...formData, type: event.target.value as MovementType })}
                  required
                >
                  <option value="entrada">Entrada / Compra</option>
                  <option value="salida">Salida / Venta</option>
                  <option value="ajuste">Ajuste manual</option>
                </select>
              </div>

              <div className="form-group">
                <label>Cantidad</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(event) => setFormData({ ...formData, quantity: Number(event.target.value) })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Observacion</label>
                <input
                  type="text"
                  placeholder="Ej: Compra semanal..."
                  value={formData.note}
                  onChange={(event) => setFormData({ ...formData, note: event.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary">
                <Icon name="Save" size={16} />
                Guardar movimiento
              </button>
            </form>
          </div>

          <div className="movements-list-card">
            <div className="card-header">
              <h2>Historial de movimientos</h2>
              <button className="btn-danger" onClick={handleClearAll}>
                <Icon name="Delete" size={16} />
                Limpiar historial
              </button>
            </div>

            <DataTable
              columns={movementColumns}
              data={movements}
              emptyMessage="No hay movimientos registrados."
              getRowId={(movement) => String(movement.id)}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default MovementsPage;
