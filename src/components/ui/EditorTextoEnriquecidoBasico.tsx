"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Eraser,
  Eye,
  IndentDecrease,
  IndentIncrease,
  Italic,
  List,
  ListOrdered,
  Pencil,
  Underline,
} from "lucide-react";
import {
  extraerTextoPlanoComercial,
  sanitizarHtmlComercial,
} from "@/utils/formatoComercialHtml";
import { ContenidoHtmlComercial } from "./ContenidoHtmlComercial";

interface EditorTextoEnriquecidoBasicoProps {
  valor: string;
  alCambiar: (nuevoHtml: string) => void;
  placeholder?: string;
  alturaMinimaPx?: number;
}

/**
 * Editor visual WYSIWYG liviano sin dependencias externas para descripciones comerciales del ERP.
 * Soporta formato básico (negrita, cursiva, subrayado), viñetas, numeración y tabulaciones (Tab / Shift+Tab).
 */
export function EditorTextoEnriquecidoBasico({
  valor,
  alCambiar,
  placeholder = "Escribí la información comercial que verá el cliente...",
  alturaMinimaPx = 192,
}: EditorTextoEnriquecidoBasicoProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const ultimoHtmlEmitidoRef = useRef<string>("");
  const [modoVistaPrevia, setModoVistaPrevia] = useState<boolean>(false);

  // Sincronizar el DOM del editor solo cuando cambia externamente (por ejemplo, al abrir otro servicio)
  useEffect(() => {
    if (modoVistaPrevia || !editorRef.current) {
      return;
    }

    const htmlNormalizado = valor ? sanitizarHtmlComercial(valor) : "";
    if (
      valor !== ultimoHtmlEmitidoRef.current &&
      editorRef.current.innerHTML !== htmlNormalizado
    ) {
      editorRef.current.innerHTML = htmlNormalizado;
      ultimoHtmlEmitidoRef.current = valor;
    }
  }, [valor, modoVistaPrevia]);

  const sincronizarCambio = () => {
    if (!editorRef.current) {
      return;
    }
    const htmlCrudo = editorRef.current.innerHTML;
    const htmlLimpio = sanitizarHtmlComercial(htmlCrudo);
    ultimoHtmlEmitidoRef.current = htmlLimpio;
    alCambiar(htmlLimpio);
  };

  const ejecutarComando = (comando: string) => {
    if (!editorRef.current) {
      return;
    }
    editorRef.current.focus();
    document.execCommand(comando, false);
    sincronizarCambio();
  };

  const obtenerBloqueActual = (): HTMLElement | null => {
    const seleccion = window.getSelection();
    if (!seleccion || seleccion.rangeCount === 0 || !editorRef.current) {
      return null;
    }

    let nodo: Node | null = seleccion.anchorNode;
    while (nodo && nodo !== editorRef.current) {
      if (nodo instanceof HTMLElement) {
        const tag = nodo.tagName.toLowerCase();
        if (tag === "li" || tag === "p" || tag === "div" || tag === "blockquote") {
          return nodo;
        }
      }
      nodo = nodo.parentNode;
    }
    return null;
  };

  const ajustarSangria = (direccion: 1 | -1) => {
    if (!editorRef.current) {
      return;
    }
    editorRef.current.focus();

    const bloque = obtenerBloqueActual();
    if (bloque && bloque.tagName.toLowerCase() === "li") {
      document.execCommand(direccion > 0 ? "indent" : "outdent", false);
      sincronizarCambio();
      return;
    }

    if (!bloque) {
      document.execCommand("formatBlock", false, "p");
    }

    const bloqueObjetivo = obtenerBloqueActual();
    if (bloqueObjetivo) {
      const actual = Number.parseInt(
        bloqueObjetivo.getAttribute("data-sangria") ?? "0",
        10
      );
      const siguiente = Math.max(0, Math.min(3, (Number.isNaN(actual) ? 0 : actual) + direccion));

      if (siguiente === 0) {
        bloqueObjetivo.removeAttribute("data-sangria");
        bloqueObjetivo.style.paddingLeft = "";
      } else {
        // Si es un <p>, convertir a <div data-sangria="N"> para que el sanitizador preserve el nivel
        let contenedor = bloqueObjetivo;
        if (contenedor.tagName.toLowerCase() === "p") {
          const reemplazo = document.createElement("div");
          reemplazo.innerHTML = contenedor.innerHTML;
          contenedor.replaceWith(reemplazo);
          contenedor = reemplazo;
        }
        contenedor.setAttribute("data-sangria", String(siguiente));
      }
    }

    sincronizarCambio();
  };

  const manejarKeyDown = (evento: React.KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === "Tab") {
      evento.preventDefault();
      ajustarSangria(evento.shiftKey ? -1 : 1);
    }
  };

  const manejarPegado = (evento: React.ClipboardEvent<HTMLDivElement>) => {
    evento.preventDefault();
    const htmlPortapapeles = evento.clipboardData.getData("text/html");
    const textoPortapapeles = evento.clipboardData.getData("text/plain");
    const limpio = sanitizarHtmlComercial(htmlPortapapeles || textoPortapapeles);
    document.execCommand("insertHTML", false, limpio);
    sincronizarCambio();
  };

  const estaVacio = extraerTextoPlanoComercial(valor).length === 0;

  return (
    <div className="rounded-xl border border-white/15 bg-white/[0.03] focus-within:border-sky-400 transition-colors overflow-hidden">
      {/* Barra de herramientas WYSIWYG */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5 bg-white/[0.04] border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("bold")}
            title="Negrita (Ctrl+B)"
            aria-label="Negrita"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("italic")}
            title="Cursiva (Ctrl+I)"
            aria-label="Cursiva"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("underline")}
            title="Subrayado (Ctrl+U)"
            aria-label="Subrayado"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-white/10 mx-1" aria-hidden="true" />

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("insertUnorderedList")}
            title="Lista con viñetas"
            aria-label="Lista con viñetas"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <List className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("insertOrderedList")}
            title="Lista numerada"
            aria-label="Lista numerada"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-white/10 mx-1" aria-hidden="true" />

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ajustarSangria(-1)}
            title="Disminuir tabulación (Shift+Tab)"
            aria-label="Disminuir tabulación"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <IndentDecrease className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ajustarSangria(1)}
            title="Aumentar tabulación (Tab)"
            aria-label="Aumentar tabulación"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <IndentIncrease className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-white/10 mx-1" aria-hidden="true" />

          <button
            type="button"
            disabled={modoVistaPrevia}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ejecutarComando("removeFormat")}
            title="Quitar formato del texto seleccionado"
            aria-label="Quitar formato"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setModoVistaPrevia((previo) => !previo)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/5 hover:bg-white/10 text-sky-300 border border-white/10 transition-colors cursor-pointer"
        >
          {modoVistaPrevia ? (
            <>
              <Pencil className="w-3 h-3" />
              <span>Editar</span>
            </>
          ) : (
            <>
              <Eye className="w-3 h-3" />
              <span>Vista previa</span>
            </>
          )}
        </button>
      </div>

      {/* Área de edición WYSIWYG o Vista Previa */}
      {modoVistaPrevia ? (
        <div
          style={{ minHeight: `${alturaMinimaPx}px` }}
          className="p-3.5 text-sm text-neutral-200 max-h-72 overflow-y-auto bg-[#07090E]/60"
        >
          {estaVacio ? (
            <span className="text-neutral-500 italic text-xs">{placeholder}</span>
          ) : (
            <ContenidoHtmlComercial contenido={valor} />
          )}
        </div>
      ) : (
        <div className="relative">
          {estaVacio && (
            <span className="pointer-events-none absolute top-3 left-3.5 text-xs text-neutral-500">
              {placeholder}
            </span>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Descripción comercial con formato"
            onInput={sincronizarCambio}
            onBlur={sincronizarCambio}
            onKeyDown={manejarKeyDown}
            onPaste={manejarPegado}
            style={{ minHeight: `${alturaMinimaPx}px` }}
            className="p-3.5 text-sm text-neutral-100 focus:outline-none max-h-72 overflow-y-auto space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_strong]:font-semibold [&_strong]:text-white [&_b]:font-semibold [&_em]:italic [&_u]:underline [&_[data-sangria='1']]:pl-4 [&_[data-sangria='1']]:border-l [&_[data-sangria='1']]:border-sky-500/30 [&_[data-sangria='2']]:pl-8 [&_[data-sangria='2']]:border-l [&_[data-sangria='2']]:border-sky-500/30 [&_[data-sangria='3']]:pl-12 [&_[data-sangria='3']]:border-l [&_[data-sangria='3']]:border-sky-500/30"
          />
        </div>
      )}

      <div className="px-3 py-1.5 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-[11px] text-neutral-500">
        <span>Usá viñetas, negrita o Tab / Shift+Tab para sangrías</span>
        <span>Formato HTML seguro</span>
      </div>
    </div>
  );
}
