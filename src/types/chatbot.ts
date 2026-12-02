export interface FiltrosConversacionesChatbot {
  terminoBusqueda?: string;
  idioma?: string;
  soloConPresupuesto?: boolean;
  pagina?: number;
  tamanioPagina?: number;
}

export interface ConversacionChatbotResumen {
  id: string;
  sesionPublicaId: string;
  idioma: string;
  rutaOrigen?: string | null;
  etapaRelevamiento: string;
  clasificacionDetectada?: string | null;
  presupuestoGeneradoId?: string | null;
  codigoPresupuestoGenerado?: string | null;
  cantidadMensajes: number;
  totalTokensEntrada: number;
  totalTokensSalida: number;
  fechaCreacion: string;
  fechaUltimoMensaje: string;
}

export interface PaginadoConversacionesChatbot {
  elementos: ConversacionChatbotResumen[];
  totalRegistros: number;
  paginaActual: number;
  tamanioPagina: number;
  totalPaginas: number;
}

export interface MensajeChatbotAdmin {
  id: string;
  rol: string;
  contenido: string;
  herramientasEjecutadasJson?: string | null;
  accionesUiJson?: string | null;
  tokensEntrada: number;
  tokensSalida: number;
  latenciaMs: number;
  fechaCreacion: string;
}

export interface ConversacionChatbotDetalle {
  id: string;
  sesionPublicaId: string;
  idioma: string;
  rutaOrigen?: string | null;
  etapaRelevamiento: string | number;
  estadoRelevamientoJson?: string | null;
  clasificacionDetectada?: string | null;
  presupuestoGeneradoId?: string | null;
  codigoPresupuestoGenerado?: string | null;
  totalTokensEntrada: number;
  totalTokensSalida: number;
  fechaCreacion: string;
  fechaUltimoMensaje: string;
  mensajes: MensajeChatbotAdmin[];
}

export interface RelevamientoChatbotParsed {
  TipoProyecto?: string | null;
  ObjetivoNegocio?: string | null;
  CantidadSecciones?: number | null;
  TieneVentaProductos?: boolean | null;
  RequierePasarelaPago?: boolean | null;
  NombrePasarelaPago?: string | null;
  RequiereSistemaAMedida?: boolean;
  AdicionalesSolicitadosClaves?: string[];
  FuncionalidadesComplejasDetectadas?: string[];
  ProblemaOperativo?: string | null;
  RolesUsuarios?: string | null;
  ModulosCriticos?: string[];
  PlazoObjetivo?: string | null;
  Alcances?: string[];
  Limites?: string[];
  FueraDeAlcance?: string[];
  AlcancesConfirmadosPorCliente?: boolean;
  NombreCliente?: string | null;
  EmailCliente?: string | null;
  TelefonoWhatsAppCliente?: string | null;
  EmpresaCliente?: string | null;
  RubroCliente?: string | null;
}

export interface ConocimientoChatbot {
  id: string;
  categoria: string;
  titulo: string;
  idioma: string;
  contenido: string;
  prioridad: number;
  activo: boolean;
  fechaActualizacion: string;
}

export interface GuardarConocimientoChatbotRequest {
  categoria: string;
  titulo: string;
  idioma: string;
  contenido: string;
  prioridad: number;
  activo: boolean;
}

export interface ConfiguracionChatbot {
  id: string;
  habilitado: boolean;
  modeloActivo: string;
  promptSistemaBase: string;
  temperatura: number;
  limiteMensajesPorSesion: number;
  limitePresupuestosPorSesion: number;
  limiteTokensDiario: number;
  fechaActualizacion: string;
}

export interface ActualizarConfiguracionChatbotRequest {
  habilitado: boolean;
  modeloActivo: string;
  promptSistemaBase: string;
  temperatura: number;
  limiteMensajesPorSesion: number;
  limitePresupuestosPorSesion: number;
  limiteTokensDiario: number;
}

export interface MetricasChatbot {
  totalConversaciones: number;
  conversacionesUltimos30Dias: number;
  presupuestosGeneradosTotal: number;
  tokensConsumidosHoy: number;
  tokensConsumidosMes: number;
  limiteTokensDiario: number;
}
