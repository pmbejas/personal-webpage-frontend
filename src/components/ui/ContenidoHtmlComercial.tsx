import React from "react";
import {
  NodoHtmlComercial,
  parsearHtmlComercialSeguro,
} from "@/utils/formatoComercialHtml";

interface ContenidoHtmlComercialProps {
  contenido?: string | null;
  className?: string;
}

const CLASES_SANGRIA: Record<1 | 2 | 3, string> = {
  1: "pl-4 border-l border-sky-500/25",
  2: "pl-8 border-l border-sky-500/25",
  3: "pl-12 border-l border-sky-500/25",
};

function renderizarNodo(nodo: NodoHtmlComercial, clave: string): React.ReactNode {
  if (nodo.tipo === "texto") {
    return nodo.contenido;
  }

  if (nodo.etiqueta === "br") {
    return <br key={clave} />;
  }

  const hijos = nodo.hijos.map((hijo, indice) =>
    renderizarNodo(hijo, `${clave}-${indice}`)
  );

  switch (nodo.etiqueta) {
    case "p":
      return (
        <p key={clave} className="leading-relaxed">
          {hijos}
        </p>
      );
    case "strong":
      return (
        <strong key={clave} className="font-semibold text-white">
          {hijos}
        </strong>
      );
    case "em":
      return (
        <em key={clave} className="italic text-neutral-300">
          {hijos}
        </em>
      );
    case "u":
      return (
        <u key={clave} className="underline underline-offset-2">
          {hijos}
        </u>
      );
    case "ul":
      return (
        <ul key={clave} className="list-disc pl-5 space-y-1 marker:text-sky-400">
          {hijos}
        </ul>
      );
    case "ol":
      return (
        <ol key={clave} className="list-decimal pl-5 space-y-1 marker:text-sky-400">
          {hijos}
        </ol>
      );
    case "li":
      return (
        <li key={clave} className="leading-snug">
          {hijos}
        </li>
      );
    case "div": {
      const claseSangria = nodo.nivelSangria
        ? CLASES_SANGRIA[nodo.nivelSangria]
        : "";
      return (
        <div key={clave} className={`leading-relaxed ${claseSangria}`.trim()}>
          {hijos}
        </div>
      );
    }
  }
}

/**
 * Renderiza HTML comercial básico en elementos React reales sin utilizar dangerouslySetInnerHTML.
 */
export function ContenidoHtmlComercial({
  contenido,
  className = "",
}: ContenidoHtmlComercialProps) {
  const nodos = parsearHtmlComercialSeguro(contenido);

  if (nodos.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      {nodos.map((nodo, indice) => renderizarNodo(nodo, `nodo-${indice}`))}
    </div>
  );
}
