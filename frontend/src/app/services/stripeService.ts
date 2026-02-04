/**
 * Servicio Stripe para Dashboard Web
 * Conecta con el backend de Stripe independiente
 */

// URL del servidor backend - CONFIGURABLE POR VARIABLE DE ENTORNO
// .env.local: VITE_STRIPE_BACKEND_URL=http://localhost:3001
const STRIPE_BACKEND_URL = import.meta.env.VITE_STRIPE_BACKEND_URL || 'http://localhost:3001';

export interface PaymentIntentResponse {
  success: boolean;
  paymentIntentId: string;
  clientSecret: string;
  amount: number;
  status: string;
}

export interface PaymentConfirmResponse {
  success: boolean;
  paymentIntentId: string;
  status: string;
  amount: number;
}

export interface UploadImageResponse {
  success: boolean;
  url: string;
  fileName: string;
}

/**
 * Obtiene la URL del backend Stripe
 */
const getBackendURL = (): string => {
  console.log(`🔌 Usando backend Stripe en: ${STRIPE_BACKEND_URL}`);
  return STRIPE_BACKEND_URL;
};

/**
 * Verifica la conexión con el backend
 */
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${getBackendURL()}/health`);
    return response.ok;
  } catch (error) {
    console.error('❌ Backend no disponible:', error);
    return false;
  }
};

/**
 * Crear un Payment Intent en Stripe
 */
export const createPaymentIntent = async (
  orderId: string,
  amount: number,
  description?: string
): Promise<PaymentIntentResponse> => {
  try {
    const url = `${getBackendURL()}/create-payment-intent`;
    console.log(`📤 POST ${url}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Convertir a centavos
        currency: 'mxn',
        description: description || `Pedido ${orderId}`,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error creando payment intent');
    }

    const data = await response.json();
    console.log('✅ Payment intent creado:', data.paymentIntentId);

    return data;
  } catch (error: any) {
    console.error('❌ Error creando payment intent:', error.message);
    throw error;
  }
};

/**
 * Confirmar un pago
 */
export const confirmPayment = async (
  paymentIntentId: string,
  token: string,
  cardholderName?: string
): Promise<PaymentConfirmResponse> => {
  try {
    const url = `${getBackendURL()}/confirm-payment`;
    console.log(`📤 POST ${url}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        payment_intent_id: paymentIntentId,
        token: token,
        cardholder_name: cardholderName,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error confirmando pago');
    }

    const data = await response.json();
    console.log('✅ Pago confirmado:', data.status);

    return data;
  } catch (error: any) {
    console.error('❌ Error confirmando pago:', error.message);
    throw error;
  }
};

/**
 * Obtener estado de un Payment Intent
 */
export const getPaymentIntentStatus = async (
  paymentIntentId: string
): Promise<any> => {
  try {
    const url = `${getBackendURL()}/payment-intent/${paymentIntentId}`;
    console.log(`📥 GET ${url}`);

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error obteniendo estado');
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error('❌ Error obteniendo estado:', error.message);
    throw error;
  }
};

/**
 * Cancelar un pago
 */
export const cancelPayment = async (
  paymentIntentId: string,
  reason?: string
): Promise<any> => {
  try {
    const url = `${getBackendURL()}/cancel-payment`;
    console.log(`📤 POST ${url}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        payment_intent_id: paymentIntentId,
        cancellation_reason: reason || 'requested_by_customer',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error cancelando pago');
    }

    const data = await response.json();
    console.log('✅ Pago cancelado:', data.status);

    return data;
  } catch (error: any) {
    console.error('❌ Error cancelando pago:', error.message);
    throw error;
  }
};

/**
 * Subir imagen a Supabase via backend
 */
export const uploadImage = async (
  fileName: string,
  fileBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<UploadImageResponse> => {
  try {
    const url = `${getBackendURL()}/upload-image`;
    console.log(`📤 POST ${url}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: fileName,
        fileBase64: fileBase64,
        mimeType: mimeType,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error subiendo imagen');
    }

    const data = await response.json();
    console.log('✅ Imagen subida:', data.url);

    return data;
  } catch (error: any) {
    console.error('❌ Error subiendo imagen:', error.message);
    throw error;
  }
};

export default {
  checkBackendHealth,
  createPaymentIntent,
  confirmPayment,
  getPaymentIntentStatus,
  cancelPayment,
  uploadImage,
};
