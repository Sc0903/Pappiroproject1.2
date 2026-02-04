// src/app/utils/validators.ts
/**
 * Utilidades de validación para el sistema Pappiro
 * Cumple con SRS RF-1, RF-3, RF-4 para validación de datos
 */

// ==================== VALIDACIONES DE AUTENTICACIÓN (RF-2) ====================

/**
 * Valida un correo electrónico
 * @param email Correo a validar
 * @returns boolean
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Valida si el correo es del dominio @pappiro.com
 * @param email Correo a validar
 * @returns boolean
 */
export function isPappiroEmail(email: string): boolean {
  if (!isValidEmail(email)) return false;
  return email.trim().toLowerCase().endsWith('@pappiro.com');
}

/**
 * Valida una contraseña según políticas de seguridad
 * @param password Contraseña a validar
 * @returns { isValid: boolean, errors: string[] }
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!password || typeof password !== 'string') {
    errors.push('La contraseña es requerida');
    return { isValid: false, errors };
  }
  
  const trimmedPassword = password.trim();
  
  if (trimmedPassword.length < 8) {
    errors.push('Debe tener al menos 8 caracteres');
  }
  
  if (!/[A-Z]/.test(trimmedPassword)) {
    errors.push('Debe contener al menos una letra mayúscula');
  }
  
  if (!/[a-z]/.test(trimmedPassword)) {
    errors.push('Debe contener al menos una letra minúscula');
  }
  
  if (!/[0-9]/.test(trimmedPassword)) {
    errors.push('Debe contener al menos un número');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(trimmedPassword)) {
    errors.push('Debe contener al menos un carácter especial');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// ==================== VALIDACIONES DE USUARIOS (RF-1) ====================

/**
 * Valida datos de usuario móvil (estudiante/profesor)
 * @param userData Datos del usuario
 * @returns { isValid: boolean, errors: Record<string, string> }
 */
export function validateMobileUser(userData: any): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Validación de nombre
  if (!userData.name?.trim()) {
    errors.name = 'El nombre es requerido';
  } else if (userData.name.trim().length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres';
  } else if (userData.name.trim().length > 100) {
    errors.name = 'El nombre no puede exceder 100 caracteres';
  }
  
  // Validación de email
  if (!userData.email?.trim()) {
    errors.email = 'El correo electrónico es requerido';
  } else if (!isValidEmail(userData.email)) {
    errors.email = 'Correo electrónico inválido';
  }
  
  // Validación de rol
  if (!userData.role) {
    errors.role = 'El rol es requerido';
  } else if (!['student', 'teacher'].includes(userData.role)) {
    errors.role = 'Rol inválido. Debe ser "student" o "teacher"';
  }
  
  // Validación de nivel educativo
  const validEducationLevels = ['primaria', 'secundaria', 'preparatoria', 'universidad'];
  if (!userData.educationLevel) {
    errors.educationLevel = 'El nivel educativo es requerido';
  } else if (!validEducationLevels.includes(userData.educationLevel)) {
    errors.educationLevel = 'Nivel educativo inválido';
  }
  
  // Validación opcional de teléfono
  if (userData.phone && userData.phone.trim()) {
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(userData.phone.trim().replace(/\D/g, ''))) {
      errors.phone = 'Número de teléfono inválido (debe tener 10 dígitos)';
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// ==================== VALIDACIONES DE OPERADORES (RF-3) ====================

/**
 * Valida datos de operador (CRUD - RF-3)
 * @param operatorData Datos del operador
 * @returns { isValid: boolean, errors: Record<string, string> }
 */
export function validateOperator(operatorData: any): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Validación de nombre (RF-3.1)
  if (!operatorData.name?.trim()) {
    errors.name = 'El nombre es requerido';
  } else if (operatorData.name.trim().length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres';
  } else if (operatorData.name.trim().length > 100) {
    errors.name = 'El nombre no puede exceder 100 caracteres';
  }
  
  // Validación de email (RF-3.1, RF-3.3)
  if (!operatorData.email?.trim()) {
    errors.email = 'El correo es requerido';
  } else if (!isValidEmail(operatorData.email)) {
    errors.email = 'Correo electrónico inválido';
  } else if (!isPappiroEmail(operatorData.email)) {
    errors.email = 'Solo se permiten correos @pappiro.com para operadores';
  }
  
  // Validación de contraseña (solo para creación)
  if (operatorData.requirePassword && !operatorData.password) {
    errors.password = 'La contraseña es requerida';
  } else if (operatorData.password) {
    const passwordValidation = validatePassword(operatorData.password);
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.errors[0];
    }
  }
  
  // Validación de estado (RF-3.4)
  if (operatorData.status && !['active', 'suspended'].includes(operatorData.status)) {
    errors.status = 'Estado inválido. Debe ser "active" o "suspended"';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// ==================== VALIDACIONES DE PRODUCTOS (RF-4) ====================

/**
 * Valida datos de producto (CRUD - RF-4)
 * @param productData Datos del producto
 * @returns { isValid: boolean, errors: Record<string, string> }
 */
export function validateProduct(productData: any): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Validación de nombre (RF-4.1)
  if (!productData.name?.trim()) {
    errors.name = 'El nombre del producto es requerido';
  } else if (productData.name.trim().length < 3) {
    errors.name = 'El nombre debe tener al menos 3 caracteres';
  } else if (productData.name.trim().length > 200) {
    errors.name = 'El nombre no puede exceder 200 caracteres';
  }
  
  // Validación de categoría
  const validCategories = ['cuadernos', 'lapices', 'calculadoras', 'mochilas', 'libros', 'material-arte'];
  if (!productData.category) {
    errors.category = 'La categoría es requerida';
  } else if (!validCategories.includes(productData.category)) {
    errors.category = `Categoría inválida. Opciones: ${validCategories.join(', ')}`;
  }
  
  // Validación de precio (RF-4.1)
  if (productData.price === undefined || productData.price === null) {
    errors.price = 'El precio es requerido';
  } else if (typeof productData.price !== 'number' || isNaN(productData.price)) {
    errors.price = 'El precio debe ser un número válido';
  } else if (productData.price <= 0) {
    errors.price = 'El precio debe ser mayor a 0';
  } else if (productData.price > 1000000) {
    errors.price = 'El precio no puede exceder $1,000,000';
  }
  
  // Validación de stock (RF-4.1)
  if (productData.stock === undefined || productData.stock === null) {
    errors.stock = 'El stock es requerido';
  } else if (!Number.isInteger(productData.stock)) {
    errors.stock = 'El stock debe ser un número entero';
  } else if (productData.stock < 0) {
    errors.stock = 'El stock no puede ser negativo';
  } else if (productData.stock > 100000) {
    errors.stock = 'El stock no puede exceder 100,000 unidades';
  }
  
  // Validación de niveles educativos
  const validEducationLevels = ['primaria', 'secundaria', 'preparatoria', 'universidad'];
  if (!productData.educationLevels || !Array.isArray(productData.educationLevels)) {
    errors.educationLevels = 'Los niveles educativos son requeridos';
  } else if (productData.educationLevels.length === 0) {
    errors.educationLevels = 'Debe seleccionar al menos un nivel educativo';
  } else {
    const invalidLevels = productData.educationLevels.filter(
      (level: string) => !validEducationLevels.includes(level)
    );
    if (invalidLevels.length > 0) {
      errors.educationLevels = `Niveles educativos inválidos: ${invalidLevels.join(', ')}`;
    }
  }
  
  // Validación opcional de descripción
  if (productData.description && productData.description.trim().length > 1000) {
    errors.description = 'La descripción no puede exceder 1000 caracteres';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// ==================== VALIDACIONES DE PEDIDOS (RF-5) ====================

/**
 * Valida datos de pedido
 * @param orderData Datos del pedido
 * @returns { isValid: boolean, errors: Record<string, string> }
 */
export function validateOrder(orderData: any): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Validación de usuario
  if (!orderData.userId?.trim()) {
    errors.userId = 'El usuario es requerido';
  }
  
  // Validación de items
  if (!orderData.items || !Array.isArray(orderData.items)) {
    errors.items = 'Los items del pedido son requeridos';
  } else if (orderData.items.length === 0) {
    errors.items = 'El pedido debe contener al menos un producto';
  } else {
    // Validar cada item
    orderData.items.forEach((item: any, index: number) => {
      if (!item.productId) {
        errors[`items[${index}].productId`] = 'Producto requerido';
      }
      if (!item.quantity || item.quantity <= 0) {
        errors[`items[${index}].quantity`] = 'Cantidad inválida';
      }
    });
  }
  
  // Validación de método de pago
  const validPaymentMethods = ['card', 'cash', 'transfer'];
  if (orderData.paymentMethod && !validPaymentMethods.includes(orderData.paymentMethod)) {
    errors.paymentMethod = `Método de pago inválido. Opciones: ${validPaymentMethods.join(', ')}`;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// ==================== VALIDACIONES DE QR (RF-6) ====================

/**
 * Valida un código QR
 * @param qrCode Código QR a validar
 * @returns boolean
 */
export function isValidQRCode(qrCode: string): boolean {
  if (!qrCode || typeof qrCode !== 'string') return false;
  
  // Formato esperado: PAPPIRO-ORDXXX-YYYY-ABC123
  const qrRegex = /^PAPPIRO-ORD\d{3}-\d{4}-[A-Z0-9]{6}$/;
  return qrRegex.test(qrCode.trim());
}

/**
 * Valida un código de recogida
 * @param pickupCode Código de recogida
 * @returns boolean
 */
export function isValidPickupCode(pickupCode: string): boolean {
  if (!pickupCode || typeof pickupCode !== 'string') return false;
  
  // Formato esperado: PICKUP-XXX
  const pickupRegex = /^PICKUP-\d{3}$/;
  return pickupRegex.test(pickupCode.trim());
}

// ==================== VALIDACIONES GENERALES ====================

/**
 * Valida que un campo sea un número positivo
 * @param value Valor a validar
 * @param fieldName Nombre del campo para mensaje de error
 * @returns { isValid: boolean, error?: string }
 */
export function validatePositiveNumber(value: any, fieldName: string): {
  isValid: boolean;
  error?: string;
} {
  if (value === undefined || value === null || value === '') {
    return { 
      isValid: false, 
      error: `${fieldName} es requerido` 
    };
  }
  
  const numValue = Number(value);
  if (isNaN(numValue)) {
    return { 
      isValid: false, 
      error: `${fieldName} debe ser un número válido` 
    };
  }
  
  if (numValue < 0) {
    return { 
      isValid: false, 
      error: `${fieldName} no puede ser negativo` 
    };
  }
  
  return { isValid: true };
}

/**
 * Valida que un campo no esté vacío
 * @param value Valor a validar
 * @param fieldName Nombre del campo para mensaje de error
 * @returns { isValid: boolean, error?: string }
 */
export function validateRequired(value: any, fieldName: string): {
  isValid: boolean;
  error?: string;
} {
  if (!value && value !== 0) {
    return { 
      isValid: false, 
      error: `${fieldName} es requerido` 
    };
  }
  
  if (typeof value === 'string' && !value.trim()) {
    return { 
      isValid: false, 
      error: `${fieldName} es requerido` 
    };
  }
  
  return { isValid: true };
}

/**
 * Valida la longitud de un string
 * @param value String a validar
 * @param fieldName Nombre del campo
 * @param minLength Longitud mínima
 * @param maxLength Longitud máxima
 * @returns { isValid: boolean, error?: string }
 */
export function validateStringLength(
  value: string, 
  fieldName: string, 
  minLength: number = 1, 
  maxLength: number = 255
): { isValid: boolean; error?: string } {
  if (!value && minLength > 0) {
    return { 
      isValid: false, 
      error: `${fieldName} es requerido` 
    };
  }
  
  const trimmedValue = value?.trim() || '';
  
  if (trimmedValue.length < minLength) {
    return { 
      isValid: false, 
      error: `${fieldName} debe tener al menos ${minLength} caracteres` 
    };
  }
  
  if (trimmedValue.length > maxLength) {
    return { 
      isValid: false, 
      error: `${fieldName} no puede exceder ${maxLength} caracteres` 
    };
  }
  
  return { isValid: true };
}

// ==================== EXPORTACIONES ====================

export default {
  // Autenticación
  isValidEmail,
  isPappiroEmail,
  validatePassword,
  
  // Usuarios
  validateMobileUser,
  
  // Operadores
  validateOperator,
  
  // Productos
  validateProduct,
  
  // Pedidos
  validateOrder,
  
  // QR
  isValidQRCode,
  isValidPickupCode,
  
  // Generales
  validatePositiveNumber,
  validateRequired,
  validateStringLength,
};