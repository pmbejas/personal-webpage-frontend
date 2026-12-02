"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { servicioChatbotAdmin } from "@/services/chatbot.service";
import type {
  ActualizarConfiguracionChatbotRequest,
  ConfiguracionChatbot,
  ConocimientoChatbot,
  ConversacionChatbotDetalle,
  ConversacionChatbotResumen,
  GuardarConocimientoChatbotRequest,
  MetricasChatbot,
} from "@/types/chatbot";

export function useChatbotAdmin() {
  const [cargando, setCargando] = useState<boolean>(true);
  const [metricas, setMetricas] = useState<MetricasChatbot | null>(null);
  const [conversaciones, setConversaciones] = useState<ConversacionChatbotResumen[]>([]);
  const [totalConversaciones, setTotalConversaciones] = useState<number>(0);
  const [pagina, setPagina] = useState<number>(1);
  const [totalPaginas, setTotalPaginas] = useState<number>(1);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [filtroIdioma, setFiltroIdioma] = useState<string>("todos");
  const [soloConPresupuesto, setSoloConPresupuesto] = useState<boolean>(false);

  const [detalleConversacion, setDetalleConversacion] =
    useState<ConversacionChatbotDetalle | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState<boolean>(false);

  const [conocimiento, setConocimiento] = useState<ConocimientoChatbot[]>([]);
  const [configuracion, setConfiguracion] = useState<ConfiguracionChatbot | null>(null);
  const [guardandoConocimiento, setGuardandoConocimiento] = useState<boolean>(false);
  const [guardandoConfiguracion, setGuardandoConfiguracion] = useState<boolean>(false);

  const cargarConversaciones = useCallback(
    async (paginaObjetivo = pagina) => {
      try {
        const res = await servicioChatbotAdmin.listarConversaciones({
          terminoBusqueda,
          idioma: filtroIdioma,
          soloConPresupuesto,
          pagina: paginaObjetivo,
          tamanioPagina: 15,
        });
        setConversaciones(res.elementos ?? []);
        setTotalConversaciones(res.totalRegistros ?? 0);
        setPagina(res.paginaActual ?? 1);
        setTotalPaginas(Math.max(1, res.totalPaginas ?? 1));
      } catch (error: unknown) {
        const msg =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las conversaciones de Bracey.";
        toast.error(msg);
      }
    },
    [filtroIdioma, pagina, soloConPresupuesto, terminoBusqueda]
  );

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    const [resMetricas, resConv, resConoc, resConfig] = await Promise.allSettled([
      servicioChatbotAdmin.obtenerMetricas(),
      servicioChatbotAdmin.listarConversaciones({
        terminoBusqueda,
        idioma: filtroIdioma,
        soloConPresupuesto,
        pagina: 1,
        tamanioPagina: 15,
      }),
      servicioChatbotAdmin.listarConocimiento(),
      servicioChatbotAdmin.obtenerConfiguracion(),
    ]);

    if (resMetricas.status === "fulfilled") setMetricas(resMetricas.value);
    if (resConv.status === "fulfilled") {
      setConversaciones(resConv.value.elementos ?? []);
      setTotalConversaciones(resConv.value.totalRegistros ?? 0);
      setPagina(resConv.value.paginaActual ?? 1);
      setTotalPaginas(Math.max(1, resConv.value.totalPaginas ?? 1));
    }
    if (resConoc.status === "fulfilled") setConocimiento(resConoc.value ?? []);
    if (resConfig.status === "fulfilled") setConfiguracion(resConfig.value);

    const falloAlguno = [resMetricas, resConv, resConoc, resConfig].some(
      (r) => r.status === "rejected"
    );
    if (falloAlguno) {
      toast.error("Algunos datos de Bracey AI no pudieron cargarse. Verificá que el backend esté actualizado.");
    }

    setCargando(false);
  }, [filtroIdioma, soloConPresupuesto, terminoBusqueda]);

  useEffect(() => {
    void cargarTodo();
    // Carga inicial al montar la pantalla
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirDetalleConversacion = useCallback(async (id: string) => {
    setCargandoDetalle(true);
    try {
      const detalle = await servicioChatbotAdmin.obtenerDetalleConversacion(id);
      setDetalleConversacion(detalle);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "No se pudo cargar el detalle del chat.";
      toast.error(msg);
    } finally {
      setCargandoDetalle(false);
    }
  }, []);

  const cerrarDetalleConversacion = useCallback(() => {
    setDetalleConversacion(null);
  }, []);

  const crearConocimiento = useCallback(
    async (datos: GuardarConocimientoChatbotRequest): Promise<boolean> => {
      setGuardandoConocimiento(true);
      try {
        const creado = await servicioChatbotAdmin.crearConocimiento(datos);
        setConocimiento((prev) => [creado, ...prev]);
        toast.success("Artículo agregado y caché de Bracey actualizada.");
        return true;
      } catch (error: unknown) {
        const msg =
          error instanceof Error ? error.message : "No se pudo crear el artículo.";
        toast.error(msg);
        return false;
      } finally {
        setGuardandoConocimiento(false);
      }
    },
    []
  );

  const actualizarConocimiento = useCallback(
    async (id: string, datos: GuardarConocimientoChatbotRequest): Promise<boolean> => {
      setGuardandoConocimiento(true);
      try {
        const actualizado = await servicioChatbotAdmin.actualizarConocimiento(id, datos);
        setConocimiento((prev) =>
          prev.map((item) => (item.id === id ? actualizado : item))
        );
        toast.success("Artículo actualizado y caché de Bracey invalidada.");
        return true;
      } catch (error: unknown) {
        const msg =
          error instanceof Error ? error.message : "No se pudo actualizar el artículo.";
        toast.error(msg);
        return false;
      } finally {
        setGuardandoConocimiento(false);
      }
    },
    []
  );

  const eliminarConocimiento = useCallback(async (id: string): Promise<boolean> => {
    try {
      await servicioChatbotAdmin.eliminarConocimiento(id);
      setConocimiento((prev) => prev.filter((item) => item.id !== id));
      toast.success("Artículo eliminado de la base de conocimiento.");
      return true;
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "No se pudo eliminar el artículo.";
      toast.error(msg);
      return false;
    }
  }, []);

  const guardarConfiguracion = useCallback(
    async (datos: ActualizarConfiguracionChatbotRequest): Promise<boolean> => {
      setGuardandoConfiguracion(true);
      try {
        const actualizada = await servicioChatbotAdmin.actualizarConfiguracion(datos);
        setConfiguracion(actualizada);
        const nuevasMetricas = await servicioChatbotAdmin.obtenerMetricas();
        setMetricas(nuevasMetricas);
        toast.success("Configuración de Bracey AI guardada y caché actualizada.");
        return true;
      } catch (error: unknown) {
        const msg =
          error instanceof Error ? error.message : "No se pudo guardar la configuración.";
        toast.error(msg);
        return false;
      } finally {
        setGuardandoConfiguracion(false);
      }
    },
    []
  );

  return {
    cargando,
    metricas,
    conversaciones,
    totalConversaciones,
    pagina,
    totalPaginas,
    terminoBusqueda,
    setTerminoBusqueda,
    filtroIdioma,
    setFiltroIdioma,
    soloConPresupuesto,
    setSoloConPresupuesto,
    detalleConversacion,
    cargandoDetalle,
    conocimiento,
    configuracion,
    guardandoConocimiento,
    guardandoConfiguracion,
    cargarTodo,
    cargarConversaciones,
    abrirDetalleConversacion,
    cerrarDetalleConversacion,
    crearConocimiento,
    actualizarConocimiento,
    eliminarConocimiento,
    guardarConfiguracion,
  };
}
