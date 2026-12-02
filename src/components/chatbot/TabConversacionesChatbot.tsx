"use client";

import React, { useEffect } from "react";
import {
  Search,
  Eye,
  FileDown,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  X,
  Wrench,
  Cpu,
  Loader2,
} from "lucide-react";
import { servicioChatbotAdmin } from "@/services/chatbot.service";
import type {
  ConversacionChatbotDetalle,
  ConversacionChatbotResumen,
  RelevamientoChatbotParsed,
} from "@/types/chatbot";

interface PropiedadesTabConversaciones {
  conversaciones: ConversacionChatbotResumen[];
  totalRegistros: number;
  pagina: number;
  totalPaginas: number;
  terminoBusqueda: string;
  onCambiarBusqueda: (valor: string) => void;
  filtroIdioma: string;
  onCambiarIdioma: (valor: string) => void;
  soloConPresupuesto: boolean;
  onCambiarSoloConPresupuesto: (valor: boolean) => void;
  onBuscar: (paginaObjetivo?: number) => void;
  detalle: ConversacionChatbotDetalle | null;
  cargandoDetalle: boolean;
  onVerDetalle: (id: string) => void;
  onCerrarDetalle: () => void;
}

function formatearFechaHora(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function parsearRelevamiento(json?: string | null): RelevamientoChatbotParsed | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as RelevamientoChatbotParsed;
  } catch {
    return null;
  }
}

function parsearListaStrings(json?: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function TabConversacionesChatbot({
  conversaciones,
  totalRegistros,
  pagina,
  totalPaginas,
  terminoBusqueda,
  onCambiarBusqueda,
  filtroIdioma,
  onCambiarIdioma,
  soloConPresupuesto,
  onCambiarSoloConPresupuesto,
  onBuscar,
  detalle,
  cargandoDetalle,
  onVerDetalle,
  onCerrarDetalle,
}: PropiedadesTabConversaciones) {
  useEffect(() => {
    if (!detalle) return;
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrarDetalle();
    };
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [detalle, onCerrarDetalle]);

  const relevamiento = parsearRelevamiento(detalle?.estadoRelevamientoJson);

  return (
    <div className="space-y-4">
      {/* Barra de filtros */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onBuscar(1);
        }}
        className="flex flex-col md:flex-row items-stretch md:items-center gap-3 bg-[#0B0F17] border border-white/10 rounded-2xl p-3.5"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={terminoBusqueda}
            onChange={(e) => onCambiarBusqueda(e.target.value)}
            placeholder="Buscar por código de presupuesto, cliente, email o sesión..."
            className="w-full bg-[#07090E] border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filtroIdioma}
            onChange={(e) => onCambiarIdioma(e.target.value)}
            className="bg-[#07090E] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="todos">Todos los idiomas</option>
            <option value="es">Español (ES)</option>
            <option value="en">Inglés (EN)</option>
          </select>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#07090E] border border-white/15 text-xs text-neutral-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={soloConPresupuesto}
              onChange={(e) => onCambiarSoloConPresupuesto(e.target.checked)}
              className="rounded border-white/20 bg-transparent text-sky-500 focus:ring-sky-500"
            />
            <span>Con PDF emitido</span>
          </label>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-semibold text-xs transition-colors cursor-pointer"
          >
            Filtrar
          </button>
        </div>
      </form>

      {/* Vista móvil (< md): Tarjetas */}
      <div className="space-y-3 md:hidden">
        {conversaciones.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-6 text-center text-xs text-neutral-400">
            Todavía no hay conversaciones registradas con estos filtros.
          </div>
        ) : (
          conversaciones.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-sky-300 truncate">
                    {c.codigoPresupuestoGenerado || `Sesión ${c.sesionPublicaId.slice(0, 8)}`}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    {formatearFechaHora(c.fechaUltimoMensaje)}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-white/5 border border-white/10 text-neutral-300">
                  {c.idioma}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-lg bg-sky-500/10 text-sky-300 border border-sky-500/20">
                  {c.etapaRelevamiento}
                </span>
                {c.clasificacionDetectada && (
                  <span
                    className={`px-2 py-0.5 rounded-lg border ${
                      c.clasificacionDetectada === "cotizable"
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                        : "bg-amber-500/10 text-amber-300 border-amber-500/25"
                    }`}
                  >
                    {c.clasificacionDetectada === "cotizable" ? "Cotizable" : "A convenir"}
                  </span>
                )}
                <span className="text-neutral-400">{c.cantidadMensajes} msgs</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onVerDetalle(c.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-medium text-white"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver conversación</span>
                </button>
                {c.codigoPresupuestoGenerado && (
                  <a
                    href={servicioChatbotAdmin.obtenerUrlPdfPresupuesto(c.codigoPresupuestoGenerado)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-500/15 border border-sky-500/30 px-3 py-2 text-xs font-medium text-sky-300"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Vista escritorio (>= md): Tabla */}
      <div className="hidden md:block rounded-2xl border border-white/10 bg-[#0B0F17] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                <th className="px-4 py-3">Última Actividad</th>
                <th className="px-4 py-3">Etapa / Clasificación</th>
                <th className="px-4 py-3">Presupuesto PDF</th>
                <th className="px-4 py-3 text-center">Msgs</th>
                <th className="px-4 py-3 text-right">Tokens (E / S)</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {conversaciones.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                    Todavía no hay conversaciones registradas con estos filtros.
                  </td>
                </tr>
              ) : (
                conversaciones.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">
                        {formatearFechaHora(c.fechaUltimoMensaje)}
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">
                        {c.idioma.toUpperCase()} · {c.sesionPublicaId.slice(0, 12)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20 text-[11px]">
                          {c.etapaRelevamiento}
                        </span>
                        {c.clasificacionDetectada && (
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] ${
                              c.clasificacionDetectada === "cotizable"
                                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                                : "bg-amber-500/10 text-amber-300 border-amber-500/25"
                            }`}
                          >
                            {c.clasificacionDetectada === "cotizable"
                              ? "Cotizable"
                              : "A convenir"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {c.codigoPresupuestoGenerado ? (
                        <a
                          href={servicioChatbotAdmin.obtenerUrlPdfPresupuesto(
                            c.codigoPresupuestoGenerado
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-sky-300 hover:text-sky-200 underline underline-offset-2"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>{c.codigoPresupuestoGenerado}</span>
                        </a>
                      ) : (
                        <span className="text-neutral-500">Sin emitir</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-300">
                      {c.cantidadMensajes}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-neutral-300">
                      {c.totalTokensEntrada.toLocaleString("es-AR")} /{" "}
                      {c.totalTokensSalida.toLocaleString("es-AR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onVerDetalle(c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-sky-500/20 border border-white/10 hover:border-sky-500/40 text-neutral-200 hover:text-sky-200 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Auditar</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación */}
      {totalRegistros > 0 && (
        <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
          <span>
            {totalRegistros} conversación(es) · Página {pagina} de {totalPaginas}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => onBuscar(pagina - 1)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 cursor-pointer"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pagina >= totalPaginas}
              onClick={() => onBuscar(pagina + 1)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 cursor-pointer"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal de detalle de conversación y ficha de relevamiento */}
      {(detalle || cargandoDetalle) && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-2.5 sm:px-[5vw] sm:py-[5vh] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full h-full rounded-2xl border border-white/15 bg-[#0B0F17] flex flex-col overflow-hidden shadow-2xl">
            <header className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10 shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 truncate">
                  <MessageSquare className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Auditoría de Conversación Bracey AI</span>
                </h3>
                {detalle && (
                  <p className="text-[11px] font-mono text-neutral-400 truncate">
                    Sesión {detalle.sesionPublicaId} · {detalle.idioma.toUpperCase()} ·{" "}
                    {(detalle.totalTokensEntrada + detalle.totalTokensSalida).toLocaleString("es-AR")} tokens
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {detalle?.codigoPresupuestoGenerado && (
                  <a
                    href={servicioChatbotAdmin.obtenerUrlPdfPresupuesto(
                      detalle.codigoPresupuestoGenerado
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3 py-1.5 text-xs font-semibold text-black"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF {detalle.codigoPresupuestoGenerado}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onCerrarDetalle}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                  aria-label="Cerrar detalle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {cargandoDetalle ? (
              <div className="flex-1 flex items-center justify-center gap-2 text-sm text-neutral-400">
                <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
                <span>Cargando conversación...</span>
              </div>
            ) : detalle ? (
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
                {/* Hilo de mensajes */}
                <div className="lg:col-span-7 p-4 sm:p-5 space-y-3 lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-white/10">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                    Transcripción ({detalle.mensajes.length} mensajes)
                  </h4>

                  {detalle.mensajes.map((m) => {
                    const herramientas = parsearListaStrings(m.herramientasEjecutadasJson);
                    const esUsuario = m.rol === "user";

                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-3.5 text-xs border ${
                          esUsuario
                            ? "bg-sky-500/10 border-sky-500/25 ml-6"
                            : "bg-white/[0.03] border-white/10 mr-4"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5 text-[10px] font-mono text-neutral-400">
                          <span className={esUsuario ? "text-sky-300 font-bold" : "text-emerald-300 font-bold"}>
                            {esUsuario ? "VISITANTE" : "BRACEY AI"}
                          </span>
                          <span>
                            {formatearFechaHora(m.fechaCreacion)}
                            {!esUsuario && m.latenciaMs > 0 ? ` · ${m.latenciaMs} ms` : ""}
                          </span>
                        </div>

                        <p className="text-neutral-200 whitespace-pre-wrap leading-relaxed">
                          {m.contenido}
                        </p>

                        {herramientas.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                            <Wrench className="w-3 h-3 text-sky-400" />
                            {herramientas.map((h, i) => (
                              <span
                                key={`${m.id}-h-${i}`}
                                className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono text-neutral-300"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Ficha estructurada de relevamiento */}
                <div className="lg:col-span-5 p-4 sm:p-5 space-y-4 lg:overflow-y-auto bg-[#07090E]/60">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-sky-400" />
                    <span>Ficha de Relevamiento Estructurada</span>
                  </h4>

                  {!relevamiento ? (
                    <p className="text-xs text-neutral-500">
                      Esta conversación aún no registró slots de relevamiento.
                    </p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                            Tipo detectado
                          </span>
                          <span className="text-white font-semibold">
                            {relevamiento.TipoProyecto || "Sin definir"}
                          </span>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                            Secciones / Venta
                          </span>
                          <span className="text-white font-semibold">
                            {relevamiento.CantidadSecciones ?? "-"} ·{" "}
                            {relevamiento.TieneVentaProductos ? "Con venta" : "Informativo"}
                          </span>
                        </div>
                      </div>

                      {(relevamiento.NombreCliente || relevamiento.EmailCliente) && (
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                            Datos del Solicitante
                          </span>
                          <p className="text-white font-semibold">{relevamiento.NombreCliente}</p>
                          <p className="text-neutral-300">{relevamiento.EmailCliente}</p>
                          <p className="text-neutral-400">{relevamiento.TelefonoWhatsAppCliente}</p>
                        </div>
                      )}

                      {(relevamiento.ProblemaOperativo ||
                        relevamiento.RolesUsuarios ||
                        (relevamiento.ModulosCriticos && relevamiento.ModulosCriticos.length > 0) ||
                        relevamiento.PlazoObjetivo) && (
                        <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-3 space-y-2">
                          <span className="text-[10px] font-mono uppercase text-purple-300 font-bold block">
                            Brief Técnico — Sistema a Medida
                          </span>
                          {relevamiento.ProblemaOperativo && (
                            <div>
                              <span className="text-[10px] text-neutral-400 block">Desafío operativo</span>
                              <p className="text-neutral-200">{relevamiento.ProblemaOperativo}</p>
                            </div>
                          )}
                          {relevamiento.RolesUsuarios && (
                            <div>
                              <span className="text-[10px] text-neutral-400 block">Roles / Usuarios</span>
                              <p className="text-neutral-200">{relevamiento.RolesUsuarios}</p>
                            </div>
                          )}
                          {relevamiento.ModulosCriticos && relevamiento.ModulosCriticos.length > 0 && (
                            <div>
                              <span className="text-[10px] text-neutral-400 block mb-1">Módulos clave</span>
                              <ul className="space-y-0.5 text-neutral-200 list-disc pl-4">
                                {relevamiento.ModulosCriticos.map((m, idx) => (
                                  <li key={`mod-${idx}`}>{m}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {relevamiento.PlazoObjetivo && (
                            <div>
                              <span className="text-[10px] text-neutral-400 block">Plazo objetivo</span>
                              <p className="text-neutral-200">{relevamiento.PlazoObjetivo}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {relevamiento.Alcances && relevamiento.Alcances.length > 0 && (
                        <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-3">
                          <span className="text-[10px] font-mono uppercase text-sky-300 font-bold block mb-1.5">
                            Alcance Incluido
                          </span>
                          <ul className="space-y-1 text-neutral-200 list-disc pl-4">
                            {relevamiento.Alcances.map((a, idx) => (
                              <li key={`alc-${idx}`}>{a}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {relevamiento.Limites && relevamiento.Limites.length > 0 && (
                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                          <span className="text-[10px] font-mono uppercase text-amber-300 font-bold block mb-1.5">
                            Límites Acordados
                          </span>
                          <ul className="space-y-1 text-neutral-200 list-disc pl-4">
                            {relevamiento.Limites.map((l, idx) => (
                              <li key={`lim-${idx}`}>{l}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {relevamiento.FueraDeAlcance && relevamiento.FueraDeAlcance.length > 0 && (
                        <div className="rounded-xl border border-white/15 bg-white/[0.03] p-3">
                          <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1.5">
                            Fuera de Alcance
                          </span>
                          <ul className="space-y-1 text-neutral-300 list-disc pl-4">
                            {relevamiento.FueraDeAlcance.map((f, idx) => (
                              <li key={`fue-${idx}`}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
