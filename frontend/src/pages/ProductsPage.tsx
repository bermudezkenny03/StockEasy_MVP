import React, { useCallback, useEffect, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { categoryService, productService, supplierService } from '../api';
import DataTable from '../components/DataTable';
import { Icon } from '../components/Icons';
import { useAuth, useNotification } from '../hooks';
import { Category, Product, ProductInput, Supplier } from '../types';

const emptyProduct: ProductInput = {
  name: '',
  category_id: 0,
  supplier_id: null,
  quantity: 0,
  min_stock: 5,
  price: 0,
};

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function toProductInput(product: Product): ProductInput {
  return {
    name: product.name,
    category_id: product.category_id,
    supplier_id: product.supplier_id,
    quantity: product.quantity,
    min_stock: product.min_stock,
    price: product.price,
  };
}

function readNumber(value: string): number {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function ProductsPage() {
  const { token } = useAuth();
  const { success: showSuccess, error: showError, confirm: showConfirm } = useNotification();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState<ProductInput>(emptyProduct);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [productData, categoryData, supplierData] = await Promise.all([
        productService.fetchAll(token),
        categoryService.fetchAll(token),
        supplierService.fetchAll(token),
      ]);
      setProducts(productData);
      setCategories(categoryData);
      setSuppliers(supplierData);
    } catch {
      showError('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [showError, token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateDraft = (patch: Partial<ProductInput>) => {
    setFormData((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    if (!formData.category_id) {
      showError('Selecciona una categoria');
      return;
    }

    try {
      if (editing) {
        await productService.update(token, editing, formData);
        showSuccess('Producto actualizado');
      } else {
        await productService.create(token, formData);
        showSuccess('Producto registrado');
      }

      setFormData(emptyProduct);
      setEditing(null);
      await loadData();
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Error al guardar');
    }
  };

  const handleEdit = (product: Product) => {
    setFormData(toProductInput(product));
    setEditing(product.id);
  };

  const handleDelete = async (id: number) => {
    if (!(await showConfirm('Eliminar este producto?')) || !token) return;

    try {
      await productService.delete(token, id);
      showSuccess('Producto eliminado');
      await loadData();
    } catch {
      showError('Error al eliminar');
    }
  };

  const handleClearAll = async () => {
    if (!(await showConfirm('Limpiar TODO el inventario? Esta accion no se puede deshacer.')) || !token) return;

    try {
      await productService.clearAll(token);
      showSuccess('Inventario limpiado');
      await loadData();
    } catch {
      showError('Error al limpiar');
    }
  };

  const filtered = products.filter((product) => {
    const query = search.toLowerCase();
    return (
      product.code.toLowerCase().includes(query) ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      (product.supplier || '').toLowerCase().includes(query)
    );
  });

  const productColumns: ColumnDef<Product>[] = [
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
      accessorKey: 'supplier',
      header: 'Proveedor',
      size: 160,
      cell: ({ row }) => row.original.supplier || '-',
    },
    {
      accessorKey: 'quantity',
      header: 'Cantidad',
      size: 110,
    },
    {
      accessorKey: 'min_stock',
      header: 'Minimo',
      size: 100,
    },
    {
      accessorKey: 'price',
      header: 'Precio',
      size: 130,
      cell: ({ row }) => currencyFormatter.format(row.original.price),
    },
    {
      id: 'actions',
      header: 'Acciones',
      size: 190,
      enableSorting: false,
      cell: ({ row }) => {
        const product = row.original;

        return (
          <div className="actions">
            <button className="btn-edit" onClick={() => handleEdit(product)}>
              <Icon name="Edit" size={14} />
              Editar
            </button>
            <button className="btn-delete" onClick={() => handleDelete(product.id)}>
              <Icon name="Delete" size={14} />
              Eliminar
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <section className="products-section">
      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="products-layout">
          <div className="product-form-card">
            <h2>{editing ? 'Editar producto' : 'Registrar producto'}</h2>
            <form onSubmit={handleSubmit}>
              <p className="field-hint">El codigo se genera automaticamente en el backend al guardar.</p>

              <input
                type="text"
                placeholder="Nombre del producto"
                value={formData.name}
                onChange={(event) => updateDraft({ name: event.target.value })}
                required
              />

              <select
                value={formData.category_id}
                onChange={(event) => updateDraft({ category_id: Number(event.target.value) })}
                required
              >
                <option value={0}>Selecciona una categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={formData.supplier_id ?? 0}
                onChange={(event) => updateDraft({ supplier_id: Number(event.target.value) || null })}
              >
                <option value={0}>Sin proveedor</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Cantidad inicial"
                value={formData.quantity}
                onChange={(event) => updateDraft({ quantity: readNumber(event.target.value) })}
                min="0"
              />
              <input
                type="number"
                placeholder="Stock minimo"
                value={formData.min_stock}
                onChange={(event) => updateDraft({ min_stock: readNumber(event.target.value) })}
                min="0"
              />
              <input
                type="number"
                placeholder="Precio de venta"
                value={formData.price}
                onChange={(event) => updateDraft({ price: readNumber(event.target.value) })}
                min="0"
              />
              <button type="submit" className="btn-primary">
                <Icon name="Save" size={16} />
                {editing ? 'Actualizar' : 'Guardar producto'}
              </button>
              {editing && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditing(null);
                    setFormData(emptyProduct);
                  }}
                >
                  Cancelar
                </button>
              )}
            </form>
          </div>

          <div className="products-list-card">
            <div className="card-header">
              <h2>Inventario actual</h2>
              <div className="toolbar">
                <input
                  type="search"
                  placeholder="Buscar producto..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <button className="btn-danger" onClick={handleClearAll}>
                  <Icon name="Delete" size={16} />
                  Limpiar inventario
                </button>
              </div>
            </div>

            <DataTable
              columns={productColumns}
              data={filtered}
              emptyMessage="No hay productos que coincidan con la busqueda."
              getRowId={(product) => String(product.id)}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
