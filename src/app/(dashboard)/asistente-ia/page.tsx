"use client";

import React, { useState } from "react";
import {
  Bot,
  MessageSquare,
  BookOpen,
  Sliders,
  RefreshCw,
  FileSpreadsheet,
  Cpu,
} from "lucide-react";
import { CabeceraPaginaAdmin } from "@/components/layout/CabeceraPaginaAdmin";
import { useChatbotAdmin } from "@/hooks/useChatbotAdmin";
import { TabConversacionesChatbot } from "@/components/chatbot/TabConversacionesChatbot";
import { TabConocimientoChatbot } from "@/components/chatbot/TabConocimientoChatbot";
import { TabConfiguracionChatbot } from "@/components/chatbot/TabConfiguracionChatbot";

type PestanaChatbot = "conversaciones" | "conocimiento" | "configuracion";

export default function AsistenteIaPage() {
  const [pestanaActiva, setPestanaActiva] = useState<PestanaChatbot>("conversaciones");

  const {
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
  } = useChatbotAdmin();

  return (
    <div className="space-y-5 min-w-0">
      <CabeceraPaginaAdmin
        titulo="Asistente IA (Bracey)"
        subtitulo="Auditoría de relevamientos, presupuestos emitidos, base de conocimiento y consumo de tokens"
        acciones={
          <button
            type="button"
            onClick={() => void cargarTodo()}
            disabled={cargando}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-200 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cargando ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
        }
      />

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono uppercase">
            <span>Conversaciones</span>
            <MessageSquare className="w-4 h-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">
            {metricas?.totalConversaciones ?? 0}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            {metricas?.conversacionesUltimos30Dias ?? 0} en últimos 30 días
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono uppercase">
            <span>PDFs Emitidos</span>
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-300">
            {metricas?.presupuestosGeneradosTotal ?? 0}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Con alcances y aviso IA
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono uppercase">
            <span>Tokens Hoy</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">
            {(metricas?.tokensConsumidosHoy ?? 0).toLocaleString("es-AR")}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Mes: {(metricas?.tokensConsumidosMes ?? 0).toLocaleString("es-AR")}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono uppercase">
            <span>Estado Bracey</span>
            <Bot className="w-4 h-4 text-sky-400" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-white">
            {configuracion?.habilitado ? "Activo" : "Pausado"}
          </p>
          <p className="text-[11px] font-mono text-sky-300 truncate mt-0.5">
            {configuracion?.modeloActivo ?? "gemini-3.5-flash-lite"}
          </p>
        </div>
      </div>

      {/* Pestañas (scrollable en móvil sin desborde) */}
      <div className="flex items-center gap-1.5 border-b border-white/10 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setPestanaActiva("conversaciones")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
            pestanaActiva === "conversaciones"
              ? "border-sky-400 text-sky-300 bg-sky-500/10"
              : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Conversaciones ({totalConversaciones})</span>
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva("conocimiento")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
            pestanaActiva === "conocimiento"
              ? "border-sky-400 text-sky-300 bg-sky-500/10"
              : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Base de Conocimiento ({conocimiento.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva("configuracion")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
            pestanaActiva === "configuracion"
              ? "border-sky-400 text-sky-300 bg-sky-500/10"
              : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Configuración y Cuota</span>
        </button>
      </div>

      {/* Contenido de la pestaña activa */}
      {pestanaActiva === "conversaciones" && (
        <TabConversacionesChatbot
          conversaciones={conversaciones}
          totalRegistros={totalConversaciones}
          pagina={pagina}
          totalPaginas={totalPaginas}
          terminoBusqueda={terminoBusqueda}
          onCambiarBusqueda={setTerminoBusqueda}
          filtroIdioma={filtroIdioma}
          onCambiarIdioma={setFiltroIdioma}
          soloConPresupuesto={soloConPresupuesto}
          onCambiarSoloConPresupuesto={setSoloConPresupuesto}
          onBuscar={(pag) => void cargarConversaciones(pag)}
          detalle={detalleConversacion}
          cargandoDetalle={cargandoDetalle}
          onVerDetalle={(id) => void abrirDetalleConversacion(id)}
          onCerrarDetalle={cerrarDetalleConversacion}
        />
      )}

      {pestanaActiva === "conocimiento" && (
        <TabConocimientoChatbot
          articulos={conocimiento}
          guardando={guardandoConocimiento}
          onCrear={crearConocimiento}
          onActualizar={actualizarConocimiento}
          onEliminar={eliminarConocimiento}
        />
      )}

      {pestanaActiva === "configuracion" && (
        <TabConfiguracionChatbot
          configuracion={configuracion}
          metricas={metricas}
          guardando={guardandoConfiguracion}
          onGuardar={guardarConfiguracion}
        />
      )}
    </div>
  );
}
