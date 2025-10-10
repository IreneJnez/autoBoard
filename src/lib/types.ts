// Tipos compartidos para toda la aplicación

export interface Banco {
  id: string;
  nombre: string;
  codigo: string | null;
  creado_en: string;
}

export interface MetodoPago {
  id: string;
  nombre: string;
  creado_en: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  tipo: 'Gasto' | 'Ingreso';
  clasificacion_gasto: 'Necesidad' | 'Ocio / Capricho' | 'Ahorro / Inversión' | null;
  creado_en: string;
}

export interface Subcategoria {
  id: string;
  nombre: string;
  id_categoria: string;
  categoria?: Categoria;
  creado_en: string;
}

export interface Cuenta {
  id: string;
  id_banco: string | null;
  nombre: string;
  tipo: 'Banco' | 'Efectivo';
  saldo: number;
  saldo_inicial: number;
  creado_en: string;
  banco?: Banco;
}

export interface Transaccion {
  id: string;
  id_cuenta: string;
  id_categoria: string;
  id_subcategoria: string | null;
  id_metodo_pago: string;
  tipo: 'gasto' | 'ingreso';
  tipo_gasto: 'Necesidad' | 'Ocio / Capricho' | 'Ahorro / Inversión' | null;
  monto: number;
  fecha: string;
  descripcion: string | null;
  orden_dia: number;
  creado_en: string;
  cuenta?: Cuenta;
  categoria?: Categoria;
  subcategoria?: Subcategoria;
  metodo_pago?: MetodoPago;
  saldoAntes?: number;
  saldoDespues?: number;
}

export interface Transferencia {
  id: string;
  id_cuenta_origen: string;
  id_cuenta_destino: string;
  monto: number;
  fecha: string;
  descripcion: string | null;
  creado_en: string;
  cuenta_origen?: Cuenta;
  cuenta_destino?: Cuenta;
}

// Tipos para formularios
export interface FormDataTransaccion {
  id_cuenta: string;
  id_categoria: string;
  id_subcategoria: string;
  id_metodo_pago: string;
  tipo: 'gasto' | 'ingreso';
  tipo_gasto: 'Necesidad' | 'Ocio / Capricho' | 'Ahorro / Inversión';
  monto: string;
  fecha: string;
  descripcion: string;
}

export interface FormDataTransferencia {
  id_cuenta_origen: string;
  id_cuenta_destino: string;
  monto: string;
  fecha: string;
  descripcion: string;
}

// Tipos para filtros
export type FiltroTipo = 'todos' | 'gasto' | 'ingreso';
export type TipoGasto = 'Necesidad' | 'Ocio / Capricho' | 'Ahorro / Inversión';
export type TipoTransaccion = 'gasto' | 'ingreso';
export type TipoCuenta = 'Banco' | 'Efectivo';
export type TipoCategoria = 'Gasto' | 'Ingreso';

// Tipos para ticket-restaurante
export interface Gasto {
  id: string;
  monto: number;
  fecha: string;
  descripcion: string | null;
  es_compartido: boolean;
}

export interface Bizum {
  id: string;
  id_gasto: string;
  persona: string;
  monto: number;
  recibido: boolean;
  metodo: "bizum" | "efectivo";
}

export interface PersonaBizum { 
  persona: string; 
  monto: string; 
  metodo: "bizum" | "efectivo"; 
  recibido?: boolean; 
  id?: string; 
}

// Tipos para conciliación
export interface Cierre {
  id?: string;
  periodo: string;
  id_cuenta: string;
  saldo_real: number;
  nota?: string;
}

// Tipos para coches
export interface Coche {
  id: string;
  nombre: string;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  matricula: string | null;
  km_inicial: number;
  km_actual: number | null;
  creado_en: string;
}

export interface CocheKilometraje {
  id: string;
  id_coche: string;
  fecha: string;
  km: number;
  nota: string | null;
  creado_en: string;
  coche?: Coche;
}

export interface TipoMantenimientoCoche {
  id: string;
  nombre: string;
  descripcion: string | null;
  intervalo_km: number | null;
  intervalo_meses: number | null;
  sistema: string | null;
  orientativo: boolean;
  creado_en: string;
}

export interface EventoCoche {
  id: string;
  id_coche: string;
  tipo_evento: 'mantenimiento' | 'reparacion';
  id_tipo_mantenimiento: string | null;
  estado: 'pendiente' | 'realizado' | 'omitido';
  fecha_programada: string | null;
  km_programado: number | null;
  fecha_realizado: string | null;
  km_realizado: number | null;
  monto: number | null;
  proveedor: string | null;
  notas: string | null;
  id_transaccion: string | null;
  creado_en: string;
  coche?: Coche;
  tipo_mantenimiento?: TipoMantenimientoCoche;
  transaccion?: Transaccion;
}

export interface Repostaje {
  id: string;
  id_coche: string;
  fecha: string;
  km_actual: number;
  litros: number | null;
  precio_litro: number | null;
  costo_sin_descuento: number;
  descuento: number;
  costo_real: number;
  pagado_por_mi: number;
  pagado_por_otros: number;
  gasolinera: string | null;
  nota: string | null;
  creado_en: string;
  coche?: Coche;
}

export interface FacturaMantenimiento {
  id: string;
  user_id: string;
  nombre: string;
  archivo_url: string;
  fecha_subida: string;
  monto: number | null;
  comentario: string | null;
}