import api from "./api";
import type {
  ActualizarConfiguracionChatbotRequest,
  ConfiguracionChatbot,
  ConocimientoChatbot,
  ConversacionChatbotDetalle,
  FiltrosConversacionesChatbot,
  GuardarConocimientoChatbotRequest,
  MetricasChatbot,
  PaginadoConversacionesChatbot,
} from "@/types/chatbot";

export const servicioChatbotAdmin = {
  listarConversaciones: async (
    filtros: FiltrosConversacionesChatbot
  ): Promise<PaginadoConversacionesChatbot> => {
    const params: Record<string, string | number | boolean> = {
      pagina: filtros.pagina ?? 1,
      tamanioPagina: filtros.tamanioPagina ?? 15,
    };

    if (filtros.terminoBusqueda?.trim()) {
      params.terminoBusqueda = filtros.terminoBusqueda.trim();
    }
    if (filtros.idioma && filtros.idioma !== "todos") {
      params.idioma = filtros.idioma;
    }
    if (filtros.soloConPresupuesto) {
      params.soloConPresupuesto = true;
    }

    return api.get<never, PaginadoConversacionesChatbot>("/admin/chatbot/conversaciones", {
      params,
    });
  },

  obtenerDetalleConversacion: async (
    id: string
  ): Promise<ConversacionChatbotDetalle> => {
    return api.get<never, ConversacionChatbotDetalle>(`/admin/chatbot/conversaciones/${id}`);
  },

  listarConocimiento: async (): Promise<ConocimientoChatbot[]> => {
    return api.get<never, ConocimientoChatbot[]>("/admin/chatbot/conocimiento");
  },

  crearConocimiento: async (
    datos: GuardarConocimientoChatbotRequest
  ): Promise<ConocimientoChatbot> => {
    return api.post<never, ConocimientoChatbot>("/admin/chatbot/conocimiento", datos);
  },

  actualizarConocimiento: async (
    id: string,
    datos: GuardarConocimientoChatbotRequest
  ): Promise<ConocimientoChatbot> => {
    return api.put<never, ConocimientoChatbot>(`/admin/chatbot/conocimiento/${id}`, datos);
  },

  eliminarConocimiento: async (id: string): Promise<string> => {
    return api.delete<never, string>(`/admin/chatbot/conocimiento/${id}`);
  },

  obtenerConfiguracion: async (): Promise<ConfiguracionChatbot> => {
    return api.get<never, ConfiguracionChatbot>("/admin/chatbot/configuracion");
  },

  actualizarConfiguracion: async (
    datos: ActualizarConfiguracionChatbotRequest
  ): Promise<ConfiguracionChatbot> => {
    return api.put<never, ConfiguracionChatbot>("/admin/chatbot/configuracion", datos);
  },

  obtenerMetricas: async (): Promise<MetricasChatbot> => {
    return api.get<never, MetricasChatbot>("/admin/chatbot/metricas");
  },

  obtenerUrlPdfPresupuesto: (codigo: string): string => {
    const urlBaseApi =
      api.defaults.baseURL || "https://pablobejas-backend-api.onrender.com/api";
    const urlRaiz = urlBaseApi.replace(/\/api\/?$/i, "");
    return `${urlRaiz}/api/public/presupuestos/${encodeURIComponent(codigo)}/pdf`;
  },
};
