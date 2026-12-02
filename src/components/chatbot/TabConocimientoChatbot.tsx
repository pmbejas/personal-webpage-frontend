"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Save, X, BookOpen } from "lucide-react";
import type {
  ConocimientoChatbot,
  GuardarConocimientoChatbotRequest,
} from "@/types/chatbot";

interface PropiedadesTabConocimiento {
  articulos: ConocimientoChatbot[];
  guardando: boolean;
  onCrear: (datos: GuardarConocimientoChatbotRequest) => Promise<boolean>;
  onActualizar: (id: string, datos: GuardarConocimientoChatbotRequest) => Promise<boolean>;
  onEliminar: (id: string) => Promise<boolean>;
}

const CLASE_INPUT =
  "w-full bg-[#07090E] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500 transition-colors";

const FORMULARIO_VACIO: GuardarConocimientoChatbotRequest = {
  categoria: "servicios",
  titulo: "",
  idioma: "es",
  contenido: "",
  prioridad: 50,
  activo: true,
};

export function TabConocimientoChatbot({
  articulos,
  guardando,
  onCrear,
  onActualizar,
  onEliminar,
}: PropiedadesTabConocimiento) {
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false);
  const [formulario, setFormulario] =
    useState<GuardarConocimientoChatbotRequest>(FORMULARIO_VACIO);
  const [confirmandoEliminar, setConfirmandoEliminar] =
    useState<ConocimientoChatbot | null>(null);

  const abrirNuevo = () => {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setMostrarFormulario(true);
  };

  const abrirEdicion = (articulo: ConocimientoChatbot) => {
    setEditandoId(articulo.id);
    setFormulario({
      categoria: articulo.categoria,
      titulo: articulo.titulo,
      idioma: articulo.idioma,
      contenido: articulo.contenido,
      prioridad: articulo.prioridad,
      activo: articulo.activo,
    });
    setMostrarFormulario(true);
  };

  const manejarGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = editandoId
      ? await onActualizar(editandoId, formulario)
      : await onCrear(formulario);

    if (ok) {
      setMostrarFormulario(false);
      setEditandoId(null);
      setFormulario(FORMULARIO_VACIO);
    }
  };

  const confirmarEliminacion = async () => {
    if (!confirmandoEliminar) return;
    await onEliminar(confirmandoEliminar.id);
    setConfirmandoEliminar(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B0F17] border border-white/10 rounded-2xl p-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Base de Conocimiento Editable ({articulos.length})</span>
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Cada cambio invalida automáticamente la caché de Bracey AI y se refleja en la siguiente consulta.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNuevo}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-black transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Artículo</span>
        </button>
      </div>

      {mostrarFormulario && (
        <form
          onSubmit={manejarGuardar}
          className="rounded-2xl border border-sky-500/35 bg-[#0B0F17] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white">
              {editandoId ? "Editar artículo de conocimiento" : "Nuevo artículo de conocimiento"}
            </h4>
            <button
              type="button"
              onClick={() => setMostrarFormulario(false)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Título
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={formulario.titulo}
                onChange={(e) => setFormulario({ ...formulario, titulo: e.target.value })}
                placeholder="Ej. Políticas de Tienda Online y Pasarelas"
                className={CLASE_INPUT}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Categoría
              </label>
              <select
                value={formulario.categoria}
                onChange={(e) => setFormulario({ ...formulario, categoria: e.target.value })}
                className={CLASE_INPUT}
              >
                <option value="perfil">Perfil</option>
                <option value="servicios">Servicios</option>
                <option value="metodologia">Metodología</option>
                <option value="limites_comerciales">Límites comerciales</option>
                <option value="faq">Preguntas frecuentes</option>
                <option value="proyectos">Proyectos</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Idioma
                </label>
                <select
                  value={formulario.idioma}
                  onChange={(e) => setFormulario({ ...formulario, idioma: e.target.value })}
                  className={CLASE_INPUT}
                >
                  <option value="es">ES</option>
                  <option value="en">EN</option>
                  <option value="ambos">Ambos</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Prioridad
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formulario.prioridad}
                  onChange={(e) =>
                    setFormulario({ ...formulario, prioridad: Number(e.target.value) || 10 })
                  }
                  className={CLASE_INPUT}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Contenido para el contexto de Bracey
            </label>
            <textarea
              required
              rows={4}
              value={formulario.contenido}
              onChange={(e) => setFormulario({ ...formulario, contenido: e.target.value })}
              placeholder="Redactá información clara, concreta y sin ambigüedades..."
              className={CLASE_INPUT}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formulario.activo}
                onChange={(e) => setFormulario({ ...formulario, activo: e.target.checked })}
                className="rounded border-white/20 bg-transparent text-sky-500"
              />
              <span>Artículo activo (visible para Bracey)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMostrarFormulario(false)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-semibold text-black disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{guardando ? "Guardando..." : "Guardar Artículo"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Listado de artículos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {articulos.map((articulo) => (
          <article
            key={articulo.id}
            className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
              articulo.activo
                ? "border-white/10 bg-[#0B0F17]"
                : "border-white/5 bg-[#0B0F17]/50 opacity-70"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase bg-sky-500/15 text-sky-300 border border-sky-500/25">
                    {articulo.categoria}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase bg-white/5 text-neutral-300 border border-white/10">
                    {articulo.idioma}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono text-neutral-400 bg-white/5">
                    P:{articulo.prioridad}
                  </span>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                    articulo.activo
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-neutral-500/20 text-neutral-400"
                  }`}
                >
                  {articulo.activo ? "Activo" : "Pausado"}
                </span>
              </div>

              <h4 className="mt-2.5 text-sm font-bold text-white">{articulo.titulo}</h4>
              <p className="mt-1.5 text-xs text-neutral-300 leading-relaxed whitespace-pre-wrap">
                {articulo.contenido}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={() => abrirEdicion(articulo)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-neutral-200 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmandoEliminar(articulo)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Modal de confirmación de eliminación */}
      {confirmandoEliminar && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#0B0F17] p-5 space-y-4">
            <h4 className="text-sm font-bold text-white">Eliminar artículo de conocimiento</h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              ¿Seguro que querés eliminar{" "}
              <strong className="text-white">{confirmandoEliminar.titulo}</strong>? Bracey dejará de usar esta información de inmediato.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmandoEliminar(null)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void confirmarEliminacion()}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
