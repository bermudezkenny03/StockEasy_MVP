-- SQL para crear la base de datos y tablas en MySQL (usar en XAMPP)
CREATE DATABASE IF NOT EXISTS stockeasy DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stockeasy;

-- Usuarios
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) DEFAULT 'Administrador',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categorias
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Proveedores
CREATE TABLE IF NOT EXISTS suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  contact_name VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Productos
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  category_id INT NOT NULL,
  supplier_id INT DEFAULT NULL,
  quantity INT DEFAULT 0,
  min_stock INT DEFAULT 0,
  price DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

-- Movimientos
CREATE TABLE IF NOT EXISTS movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  user_id INT DEFAULT NULL,
  type ENUM('entrada','salida','ajuste') NOT NULL,
  quantity INT NOT NULL,
  note TEXT,
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Datos base
INSERT IGNORE INTO users (email, password_hash, name) VALUES
  ('admin@stockeasy.com', '$2b$10$ocf6e4dyS81VmmMXTTZhxOKBWJ4XdB3ZGSCMeZly.902mq/GXjuWm', 'Administrador');

INSERT IGNORE INTO categories (name, description) VALUES
  ('General', 'Productos sin una clasificacion especifica.'),
  ('Bebidas', 'Bebidas frias, calientes y productos relacionados.'),
  ('Alimentos', 'Productos alimenticios y consumibles.'),
  ('Limpieza', 'Articulos de aseo, limpieza y desinfeccion.'),
  ('Papeleria', 'Insumos de oficina, utiles y papeleria.'),
  ('Tecnologia', 'Equipos, accesorios y consumibles tecnologicos.'),
  ('Ferreteria', 'Herramientas, repuestos e insumos de ferreteria.'),
  ('Cuidado personal', 'Productos de higiene y cuidado personal.'),
  ('Hogar', 'Articulos para el hogar y organizacion.'),
  ('Oficina', 'Insumos administrativos y operativos.');

INSERT IGNORE INTO suppliers (name, contact_name, phone, email) VALUES
  ('Proveedor general', 'Mesa comercial', '3000000000', 'ventas@proveedorgeneral.com'),
  ('Distribuidora central', 'Ventas corporativas', '3001111111', 'pedidos@distribuidoracentral.com'),
  ('Mayorista local', 'Atencion comercial', '3002222222', 'contacto@mayoristalocal.com'),
  ('Importadora nacional', 'Compras B2B', '3003333333', 'ventas@importadoranacional.com'),
  ('Aliado logistico', 'Coordinacion', '3004444444', 'operaciones@aliadologistico.com');
