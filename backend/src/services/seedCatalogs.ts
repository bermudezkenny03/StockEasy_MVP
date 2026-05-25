import { getPool } from '../config/database';

type CategorySeed = {
  name: string;
  description: string;
};

type SupplierSeed = {
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
};

const categorySeeds: CategorySeed[] = [
  { name: 'General', description: 'Productos sin una clasificacion especifica.' },
  { name: 'Bebidas', description: 'Bebidas frias, calientes y productos relacionados.' },
  { name: 'Alimentos', description: 'Productos alimenticios y consumibles.' },
  { name: 'Limpieza', description: 'Articulos de aseo, limpieza y desinfeccion.' },
  { name: 'Papeleria', description: 'Insumos de oficina, utiles y papeleria.' },
  { name: 'Tecnologia', description: 'Equipos, accesorios y consumibles tecnologicos.' },
  { name: 'Ferreteria', description: 'Herramientas, repuestos e insumos de ferreteria.' },
  { name: 'Cuidado personal', description: 'Productos de higiene y cuidado personal.' },
  { name: 'Hogar', description: 'Articulos para el hogar y organizacion.' },
  { name: 'Oficina', description: 'Insumos administrativos y operativos.' },
];

const supplierSeeds: SupplierSeed[] = [
  {
    name: 'Proveedor general',
    contact_name: 'Mesa comercial',
    phone: '3000000000',
    email: 'ventas@proveedorgeneral.com',
  },
  {
    name: 'Distribuidora central',
    contact_name: 'Ventas corporativas',
    phone: '3001111111',
    email: 'pedidos@distribuidoracentral.com',
  },
  {
    name: 'Mayorista local',
    contact_name: 'Atencion comercial',
    phone: '3002222222',
    email: 'contacto@mayoristalocal.com',
  },
  {
    name: 'Importadora nacional',
    contact_name: 'Compras B2B',
    phone: '3003333333',
    email: 'ventas@importadoranacional.com',
  },
  {
    name: 'Aliado logistico',
    contact_name: 'Coordinacion',
    phone: '3004444444',
    email: 'operaciones@aliadologistico.com',
  },
];

export async function seedCatalogs(): Promise<void> {
  const pool = getPool();

  for (const category of categorySeeds) {
    await pool.query('INSERT IGNORE INTO categories (name, description) VALUES (?, ?)', [
      category.name,
      category.description,
    ]);
  }

  for (const supplier of supplierSeeds) {
    await pool.query(
      'INSERT IGNORE INTO suppliers (name, contact_name, phone, email) VALUES (?, ?, ?, ?)',
      [supplier.name, supplier.contact_name, supplier.phone, supplier.email]
    );
  }

  console.log(`[ok] Catalog seed ensured: ${categorySeeds.length} categories, ${supplierSeeds.length} suppliers`);
}
