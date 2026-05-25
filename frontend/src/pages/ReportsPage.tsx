import { useCallback, useEffect, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { movementService, productService } from '../api';
import DataTable from '../components/DataTable';
import { Icon } from '../components/Icons';
import { useAuth } from '../hooks';
import { Movement, Product } from '../types';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function ReportsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [prods, movs] = await Promise.all([productService.fetchAll(token), movementService.fetchAll(token)]);
      setProducts(prods);
      setMovements(movs);
    } catch {
      setProducts([]);
      setMovements([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);
  const totalValue = products.reduce((sum, product) => sum + product.quantity * product.price, 0);
  const totalMovements = movements.length;
  const lowStockCount = products.filter((product) => product.quantity <= product.min_stock).length;

  const handlePrint = () => window.print();

  const handleExportCSV = () => {
    const headers = ['Codigo', 'Producto', 'Categoria', 'Cantidad', 'Precio', 'Total'];
    const rows = products.map((product) => [
      product.code,
      product.name,
      product.category,
      product.quantity,
      product.price,
      product.quantity * product.price,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `inventario-${new Date().toISOString().split('T')[0]}.csv`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const productDetailColumns: ColumnDef<Product>[] = [
    {
      accessorKey: 'code',
      header: 'Codigo',
      size: 110,
    },
    {
      accessorKey: 'name',
      header: 'Producto',
      size: 220,
    },
    {
      accessorKey: 'category',
      header: 'Categoria',
      size: 150,
    },
    {
      accessorKey: 'quantity',
      header: 'Cantidad',
      size: 110,
    },
    {
      accessorKey: 'price',
      header: 'Precio unit.',
      size: 130,
      cell: ({ row }) => currencyFormatter.format(row.original.price),
    },
    {
      id: 'total',
      header: 'Total',
      size: 140,
      accessorFn: (product) => product.quantity * product.price,
      cell: ({ row }) => currencyFormatter.format(row.original.quantity * row.original.price),
    },
  ];

  return (
    <section className="reports-section">
      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="reports-layout">
          <div className="report-card">
            <h2>Reporte de inventario</h2>
            <div className="report-summary">
              <div className="report-line">
                <span>Total de productos</span>
                <strong>{totalProducts}</strong>
              </div>
              <div className="report-line">
                <span>Unidades disponibles</span>
                <strong>{totalUnits}</strong>
              </div>
              <div className="report-line">
                <span>Productos en alerta</span>
                <strong>{lowStockCount}</strong>
              </div>
              <div className="report-line">
                <span>Valor total del inventario</span>
                <strong>${totalValue.toLocaleString()}</strong>
              </div>
              <div className="report-line">
                <span>Total de movimientos registrados</span>
                <strong>{totalMovements}</strong>
              </div>
            </div>

            <div className="report-actions">
              <button className="btn-primary" onClick={handlePrint}>
                <Icon name="Print" size={16} />
                Imprimir reporte
              </button>
              <button className="btn-secondary" onClick={handleExportCSV}>
                <Icon name="Download" size={16} />
                Exportar CSV
              </button>
            </div>
          </div>

          <div className="report-card">
            <h2>Detalle de productos</h2>
            <DataTable
              columns={productDetailColumns}
              data={products}
              emptyMessage="No hay productos para reportar."
              getRowId={(product) => String(product.id)}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default ReportsPage;
