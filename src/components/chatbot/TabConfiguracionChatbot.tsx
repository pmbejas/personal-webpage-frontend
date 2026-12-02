"use client";

import React, { useEffect, useState } from "react";
import { Save, Cpu, ShieldAlert } from "lucide-react";
import type {
  ActualizarConfiguracionChatbotRequest,
  ConfiguracionChatbot,
  MetricasChatbot,
} from "@/types/chatbot";

interface PropiedadesTabConfiguracion {
  configuracion: ConfiguracionChatbot | null;
  metricas: MetricasChatbot | null;
  guardando: boolean;
  onGuardar: (datos: ActualizarConfiguracionChatbotRequest) => Promise<boolean>;
}

const CLASE_INPUT =
  "w-full bg-[#07090E] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500 transition-colors";

export function TabConfiguracionChatbot({
  configuracion,
  metricas,
  guardando,
  onGuardar,
}: PropiedadesTabConfiguracion) {
  const [formulario, setFormulario] = useState<ActualizarConfiguracionChatbotRequest>({
    habilitado: true,
    modeloActivo: "gemini-3.5-flash-lite",
    promptSistemaBase: "",
    temperatura: 0.3,
    limiteMensajesPorSesion: 25,
    limitePresupuestosPorSesion: 2,
    limiteTokensDiario: 500000,
  });

  useEffect(() => {
    if (!configuracion) return;
    setFormulario({
      habilitado: configuracion.habilitado,
      modeloActivo: configuracion.modeloActivo,
      promptSistemaBase: configuracion.promptSistemaBase,
      temperatura: configuracion.temperatura,
      limiteMensajesPorSesion: configuracion.limiteMensajesPorSesion,
      limitePresupuestosPorSesion: configuracion.limitePresupuestosPorSesion,
      limiteTokensDiario: configuracion.limiteTokensDiario,
    });
  }, [configuracion]);

  const porcentajeCuotaDiaria = metricas && metricas.limiteTokensDiario > 0
    ? Math.min(100, Math.round((metricas.tokensConsumidosHoy / metricas.limiteTokensDiario) * 100))
    : 0;

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGuardar(formulario);
  };

  return (
    <form onSubmit={manejarSubmit} className="space-y-4">
      {/* Consumo diario visual */}
      {metricas && (
        <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span className="font-semibold text-white">Consumo diario de tokens</span>
            <span className="font-mono text-sky-300">
              {metricas.tokensConsumidosHoy.toLocaleString("es-AR")} /{" "}
              {metricas.limiteTokensDiario.toLocaleString("es-AR")} ({porcentajeCuotaDiaria}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                porcentajeCuotaDiaria >= 85 ? "bg-amber-400" : "bg-sky-400"
              }`}
              style={{ width: `${porcentajeCuotaDiaria}%` }}
            />
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#0B0F17] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">
              Parámetros del Motor Bracey AI
            </h3>
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={formulario.habilitado}
              onChange={(e) => setFormulario({ ...formulario, habilitado: e.target.checked })}
              className="w-4 h-4 rounded border-white/20 bg-transparent text-sky-500"
            />
            <span>
              {formulario.habilitado ? "Asistente Habilitado en WebSite" : "Asistente Pausado"}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Modelo Gemini Activo
            </label>
            <input
              type="text"
              required
              value={formulario.modeloActivo}
              onChange={(e) => setFormulario({ ...formulario, modeloActivo: e.target.value })}
              className={CLASE_INPUT}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Temperatura (0.00 - 1.00)
            </label>
            <input
              type="number"
              step="0.05"
              min={0}
              max={1}
              value={formulario.temperatura}
              onChange={(e) =>
                setFormulario({ ...formulario, temperatura: Number(e.target.value) })
              }
              className={CLASE_INPUT}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Límite diario global de tokens
            </label>
            <input
              type="number"
              min={10000}
              max={10000000}
              step={10000}
              value={formulario.limiteTokensDiario}
              onChange={(e) =>
                setFormulario({ ...formulario, limiteTokensDiario: Number(e.target.value) || 500000 })
              }
              className={CLASE_INPUT}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Máx. mensajes por sesión
            </label>
            <input
              type="number"
              min={5}
              max={100}
              value={formulario.limiteMensajesPorSesion}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  limiteMensajesPorSesion: Number(e.target.value) || 25,
                })
              }
              className={CLASE_INPUT}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Máx. PDFs por sesión
            </label>
            <input
              type="number"
              min={1}
              max={5}
              value={formulario.limitePresupuestosPorSesion}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  limitePresupuestosPorSesion: Number(e.target.value) || 2,
                })
              }
              className={CLASE_INPUT}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-300 mb-1">
            System Prompt Base (personalidad y protocolo de relevamiento)
          </label>
          <textarea
            required
            rows={7}
            value={formulario.promptSistemaBase}
            onChange={(e) => setFormulario({ ...formulario, promptSistemaBase: e.target.value })}
            className={`${CLASE_INPUT} font-mono text-xs leading-relaxed`}
          />
          <p className="mt-1.5 text-[11px] text-amber-300/90 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>
              Los precios y la clasificación Cotizable vs A convenir se ejecutan siempre en C#, independientemente del texto del prompt.
            </span>
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-semibold text-black disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{guardando ? "Guardando..." : "Guardar Configuración"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
