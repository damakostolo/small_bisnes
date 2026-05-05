-- PostgreSQL schema generated for the diploma project.
-- In the application, the real schema is managed by Prisma:
-- server/prisma/schema.prisma

CREATE TYPE "Role" AS ENUM ('admin', 'manager', 'warehouse', 'owner');
CREATE TYPE "OrderStatus" AS ENUM ('new', 'confirmed', 'in_progress', 'waiting_payment', 'completed', 'cancelled');
CREATE TYPE "OrderPaymentStatus" AS ENUM ('unpaid', 'partial', 'paid');
CREATE TYPE "ResourceStatus" AS ENUM ('active', 'inactive');
CREATE TYPE "PaymentMethod" AS ENUM ('cash', 'card', 'bank_transfer');
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'paid', 'failed');
CREATE TYPE "ResourceMovementType" AS ENUM ('reserve', 'write_off', 'cancel_reserve', 'manual_adjustment');

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  role "Role" NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  "fullName" TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  notes TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resources (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  quantity DOUBLE PRECISION NOT NULL DEFAULT 0,
  "reservedQuantity" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "minQuantity" DOUBLE PRECISION NOT NULL DEFAULT 0,
  price DOUBLE PRECISION NOT NULL DEFAULT 0,
  status "ResourceStatus" NOT NULL DEFAULT 'active',
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  "customerId" INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  status "OrderStatus" NOT NULL DEFAULT 'new',
  "totalAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'unpaid',
  deadline TIMESTAMP,
  comment TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  "orderId" INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "resourceId" INTEGER NOT NULL REFERENCES resources(id) ON DELETE RESTRICT,
  quantity DOUBLE PRECISION NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  subtotal DOUBLE PRECISION NOT NULL
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  "orderId" INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount DOUBLE PRECISION NOT NULL,
  method "PaymentMethod" NOT NULL,
  status "PaymentStatus" NOT NULL DEFAULT 'paid',
  "paidAt" TIMESTAMP,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resource_movements (
  id SERIAL PRIMARY KEY,
  "resourceId" INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  "orderId" INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  type "ResourceMovementType" NOT NULL,
  quantity DOUBLE PRECISION NOT NULL,
  comment TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_customer ON orders("customerId");
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders("createdAt");
CREATE INDEX idx_order_items_order ON order_items("orderId");
CREATE INDEX idx_payments_order ON payments("orderId");
CREATE INDEX idx_movements_resource ON resource_movements("resourceId");
