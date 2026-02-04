import { MobileUser, Product, Order, DashboardMetrics } from '../types';

// ========== DATOS DE APP MÓVIL (solo lectura) ==========
export const mockMobileUsers: MobileUser[] = [
  {
    id: '1',
    name: 'Juan Pérez',
    email: 'juan@estudiante.com',
    role: 'student',
    educationLevel: 'secundaria',
    phone: '6531234567',
    createdAt: '2024-01-15T10:30:00Z',
    status: 'active'
  },
  {
    id: '2',
    name: 'María García',
    email: 'maria@profesor.com',
    role: 'teacher',
    educationLevel: 'universidad',
    phone: '6532345678',
    createdAt: '2024-01-10T09:15:00Z',
    status: 'active'
  },
  {
    id: '3',
    name: 'Carlos López',
    email: 'carlos@estudiante.com',
    role: 'student',
    educationLevel: 'preparatoria',
    createdAt: '2024-01-20T14:20:00Z',
    status: 'active'
  },
  {
    id: '4',
    name: 'Ana Martínez',
    email: 'ana@profesor.com',
    role: 'teacher',
    educationLevel: 'secundaria',
    createdAt: '2024-01-18T11:45:00Z',
    status: 'active'
  },
];

// ========== PRODUCTOS (CRUD administrativo - RF-3) ==========
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Cuaderno Profesional 100 hojas',
    category: 'cuadernos',
    price: 45.99,
    stock: 150,
    description: 'Cuaderno profesional con hojas rayadas, pasta dura',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
    educationLevels: ['primaria', 'secundaria', 'preparatoria', 'universidad'],
    status: 'active'
  },
  {
    id: '2',
    name: 'Calculadora Científica TI-84 Plus',
    category: 'calculadoras',
    price: 899.99,
    stock: 18,
    description: 'Calculadora gráfica para nivel universitario',
    imageUrl: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=400',
    educationLevels: ['preparatoria', 'universidad'],
    status: 'active'
  },
  {
    id: '3',
    name: 'Mochila Ergonómica Escolar',
    category: 'mochilas',
    price: 349.50,
    stock: 5,
    description: 'Mochila con soporte lumbar y compartimentos múltiples',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    educationLevels: ['primaria', 'secundaria', 'preparatoria'],
    status: 'active'
  },
  {
    id: '4',
    name: 'Set de Lápices de Colores 24 piezas',
    category: 'lapices',
    price: 89.99,
    stock: 42,
    description: 'Set completo de lápices profesionales marca Faber-Castell',
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400',
    educationLevels: ['primaria', 'secundaria'],
    status: 'active'
  },
  {
    id: '5',
    name: 'Libro de Matemáticas Avanzadas',
    category: 'libros',
    price: 249.99,
    stock: 3,
    description: 'Libro para nivel universitario, 5ta edición',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    educationLevels: ['universidad'],
    status: 'active'
  },
  {
    id: '6',
    name: 'Acuarelas Profesionales 12 colores',
    category: 'material-arte',
    price: 129.99,
    stock: 25,
    description: 'Set de acuarelas de alta calidad para bellas artes',
    imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400',
    educationLevels: ['secundaria', 'preparatoria', 'universidad'],
    status: 'active'
  },
];

// ========== PEDIDOS DE USUARIOS MÓVILES ==========
export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    userId: '1',
    user: mockMobileUsers[0],
    items: [
      {
        productId: '1',
        quantity: 2,
        product: mockProducts[0]
      },
      {
        productId: '4',
        quantity: 1,
        product: mockProducts[3]
      }
    ],
    total: 181.97,
    status: 'ready',
    qrCode: 'PAPPIRO-ORD001-2024-ABC123',
    createdAt: '2024-01-25T10:30:00Z',
    paymentMethod: 'card',
    paymentStatus: 'completed',
    pickupCode: 'PICKUP-001'
  },
  {
    id: 'ORD-002',
    userId: '2',
    user: mockMobileUsers[1],
    items: [
      {
        productId: '2',
        quantity: 1,
        product: mockProducts[1]
      }
    ],
    total: 899.99,
    status: 'processing',
    qrCode: 'PAPPIRO-ORD002-2024-DEF456',
    createdAt: '2024-01-24T14:45:00Z',
    paymentMethod: 'transfer',
    paymentStatus: 'completed',
    pickupCode: 'PICKUP-002'
  },
  {
    id: 'ORD-003',
    userId: '3',
    user: mockMobileUsers[2],
    items: [
      {
        productId: '3',
        quantity: 1,
        product: mockProducts[2]
      },
      {
        productId: '6',
        quantity: 1,
        product: mockProducts[5]
      }
    ],
    total: 479.49,
    status: 'pending',
    qrCode: 'PAPPIRO-ORD003-2024-GHI789',
    createdAt: '2024-01-26T09:15:00Z',
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    pickupCode: 'PICKUP-003'
  },
  {
    id: 'ORD-004',
    userId: '4',
    user: mockMobileUsers[3],
    items: [
      {
        productId: '5',
        quantity: 1,
        product: mockProducts[4]
      }
    ],
    total: 249.99,
    status: 'picked-up',
    qrCode: 'PAPPIRO-ORD004-2024-JKL012',
    createdAt: '2024-01-23T16:20:00Z',
    paymentMethod: 'card',
    paymentStatus: 'completed',
    pickupCode: 'PICKUP-004'
  },
];

// ========== MÉTRICAS PARA DASHBOARD (RF-7) ==========
export const dashboardMetrics: DashboardMetrics = {
  totalSales: mockOrders
    .filter(order => order.paymentStatus === 'completed')
    .reduce((sum, order) => sum + order.total, 0),
  totalOrders: mockOrders.length,
  totalUsers: mockMobileUsers.length,
  pendingOrders: mockOrders.filter(o => o.status === 'pending').length,
  lowStockProducts: mockProducts.filter(p => p.stock < 20).length,
  usersByRole: {
    students: mockMobileUsers.filter(u => u.role === 'student').length,
    teachers: mockMobileUsers.filter(u => u.role === 'teacher').length,
  },
  recentOrders: mockOrders.slice(0, 5),
  criticalInventory: mockProducts.filter(p => p.stock < 20).slice(0, 5),
  educationDistribution: [
    { level: 'Primaria', count: mockMobileUsers.filter(u => u.educationLevel === 'primaria').length },
    { level: 'Secundaria', count: mockMobileUsers.filter(u => u.educationLevel === 'secundaria').length },
    { level: 'Preparatoria', count: mockMobileUsers.filter(u => u.educationLevel === 'preparatoria').length },
    { level: 'Universidad', count: mockMobileUsers.filter(u => u.educationLevel === 'universidad').length },
  ],
  // Nuevas métricas según RF-7
  salesByCategory: [
    { category: 'cuadernos', total: 1200.50 },
    { category: 'calculadoras', total: 4500.75 },
    { category: 'mochilas', total: 2100.25 },
    { category: 'lapices', total: 800.30 },
    { category: 'libros', total: 1500.00 },
    { category: 'material-arte', total: 950.60 },
  ],
  activeUsers: mockMobileUsers.filter(u => u.status === 'active').length,
};