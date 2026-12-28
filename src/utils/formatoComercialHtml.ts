export type EtiquetaHtmlComercial =
  | "p"
  | "br"
  | "strong"
  | "em"
  | "u"
  | "ul"
  | "ol"
  | "li"
  | "div";

export interface NodoElementoComercial {
  tipo: "elemento";
  etiqueta: EtiquetaHtmlComercial;
  nivelSangria?: 1 | 2 | 3;
  hijos: NodoHtmlComercial[];
}

export interface NodoTextoComercial {
  tipo: "texto";
  contenido: string;
}

export type NodoHtmlComercial = NodoElementoComercial | NodoTextoComercial;

const ETIQUETAS_SIMPLES_PERMITIDAS = new Set<string>([
  "p",
  "br",
  "strong",
  "em",
  "u",
  "ul",
  "ol",
  "li",
]);

function decodificarEntidadesBasicas(texto: string): string {
  return texto
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function contieneEtiquetasHtml(entrada: string): boolean {
  return /<\/?[a-zA-Z][a-zA-Z0-9]*\b[^>]*>/.test(entrada);
}

function convertirTextoPlanoANodos(textoPlano: string): NodoHtmlComercial[] {
  const lineas = textoPlano.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const resultado: NodoHtmlComercial[] = [];
  let itemsListaActual: NodoElementoComercial[] | null = null;

  const cerrarListaSiAbierta = () => {
    if (itemsListaActual && itemsListaActual.length > 0) {
      resultado.push({
        tipo: "elemento",
        etiqueta: "ul",
        hijos: itemsListaActual,
      });
    }
    itemsListaActual = null;
  };

  for (const lineaCruda of lineas) {
    const linea = lineaCruda.trim();
    if (!linea) {
      cerrarListaSiAbierta();
      continue;
    }

    if (linea.startsWith("- ") || linea.startsWith("• ")) {
      if (!itemsListaActual) {
        itemsListaActual = [];
      }
      itemsListaActual.push({
        tipo: "elemento",
        etiqueta: "li",
        hijos: [{ tipo: "texto", contenido: linea.slice(2).trim() }],
      });
    } else {
      cerrarListaSiAbierta();
      resultado.push({
        tipo: "elemento",
        etiqueta: "p",
        hijos: [{ tipo: "texto", contenido: linea }],
      });
    }
  }

  cerrarListaSiAbierta();
  return resultado;
}

function normalizarNombreEtiqueta(nombreOriginal: string): EtiquetaHtmlComercial | null {
  const limpio = nombreOriginal.toLowerCase();
  if (limpio === "b") return "strong";
  if (limpio === "i") return "em";
  if (limpio === "blockquote" || limpio === "div") return "div";
  if (ETIQUETAS_SIMPLES_PERMITIDAS.has(limpio)) {
    return limpio as EtiquetaHtmlComercial;
  }
  return null;
}

function extraerNivelSangria(
  nombreOriginal: string,
  atributosCrudos: string
): 1 | 2 | 3 | undefined {
  if (nombreOriginal.toLowerCase() === "blockquote") {
    return 1;
  }
  const matchData = /data-sangria\s*=\s*["']?([1-3])["']?/i.exec(atributosCrudos);
  if (matchData && matchData[1]) {
    const valor = Number.parseInt(matchData[1], 10);
    if (valor === 1 || valor === 2 || valor === 3) {
      return valor;
    }
  }
  const matchMargin = /margin-left\s*:\s*(\d+)px/i.exec(atributosCrudos);
  if (matchMargin && matchMargin[1]) {
    const px = Number.parseInt(matchMargin[1], 10);
    if (px >= 72) return 3;
    if (px >= 40) return 2;
    if (px >= 16) return 1;
  }
  return undefined;
}

/**
 * Parsea una cadena HTML o texto plano hacia un árbol seguro de nodos comerciales
 * usando únicamente una lista blanca estricta (sin ejecutar scripts ni permitir atributos inseguros).
 */
export function parsearHtmlComercialSeguro(entrada?: string | null): NodoHtmlComercial[] {
  if (!entrada || !entrada.trim()) {
    return [];
  }

  let limpio = entrada
    .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  if (!contieneEtiquetasHtml(limpio)) {
    return convertirTextoPlanoANodos(limpio);
  }

  const raiz: NodoElementoComercial = {
    tipo: "elemento",
    etiqueta: "div",
    hijos: [],
  };
  const pila: NodoElementoComercial[] = [raiz];
  const regexToken = /<(\/?)([a-zA-Z0-9]+)([^>]*)>/g;
  let cursor = 0;
  let match: RegExpExecArray | null = regexToken.exec(limpio);

  while (match !== null) {
    if (match.index > cursor) {
      const texto = decodificarEntidadesBasicas(limpio.slice(cursor, match.index));
      if (texto.length > 0) {
        const tope = pila[pila.length - 1];
        if (tope) {
          tope.hijos.push({ tipo: "texto", contenido: texto });
        }
      }
    }

    const esCierre = match[1] === "/";
    const nombreCrudo = match[2] ?? "";
    const atributos = match[3] ?? "";
    const etiqueta = normalizarNombreEtiqueta(nombreCrudo);

    if (etiqueta) {
      if (etiqueta === "br") {
        if (!esCierre) {
          const tope = pila[pila.length - 1];
          if (tope) {
            tope.hijos.push({ tipo: "elemento", etiqueta: "br", hijos: [] });
          }
        }
      } else if (esCierre) {
        let indiceEncontrado = -1;
        for (let i = pila.length - 1; i >= 1; i--) {
          const candidato = pila[i];
          if (
            candidato &&
            (candidato.etiqueta === etiqueta ||
              (etiqueta === "div" && candidato.etiqueta === "p"))
          ) {
            indiceEncontrado = i;
            break;
          }
        }
        if (indiceEncontrado >= 1) {
          pila.splice(indiceEncontrado);
        }
      } else {
        const sangria =
          etiqueta === "div" ? extraerNivelSangria(nombreCrudo, atributos) : undefined;
        const nuevoNodo: NodoElementoComercial = {
          tipo: "elemento",
          etiqueta: etiqueta === "div" && !sangria ? "p" : etiqueta,
          nivelSangria: sangria,
          hijos: [],
        };
        const tope = pila[pila.length - 1];
        if (tope) {
          tope.hijos.push(nuevoNodo);
          pila.push(nuevoNodo);
        }
      }
    }

    cursor = match.index + match[0].length;
    match = regexToken.exec(limpio);
  }

  if (cursor < limpio.length) {
    const resto = decodificarEntidadesBasicas(limpio.slice(cursor));
    if (resto.length > 0) {
      const tope = pila[pila.length - 1];
      if (tope) {
        tope.hijos.push({ tipo: "texto", contenido: resto });
      }
    }
  }

  return raiz.hijos;
}

function serializarNodo(nodo: NodoHtmlComercial): string {
  if (nodo.tipo === "texto") {
    return escaparHtml(nodo.contenido);
  }
  if (nodo.etiqueta === "br") {
    return "<br>";
  }
  const hijosHtml = nodo.hijos.map(serializarNodo).join("");
  if (nodo.etiqueta === "div" && nodo.nivelSangria) {
    return `<div data-sangria="${nodo.nivelSangria}">${hijosHtml}</div>`;
  }
  return `<${nodo.etiqueta}>${hijosHtml}</${nodo.etiqueta}>`;
}

/**
 * Normaliza y sanitiza HTML de entrada produciendo únicamente etiquetas permitidas de la lista blanca.
 */
export function sanitizarHtmlComercial(entrada?: string | null): string {
  const nodos = parsearHtmlComercialSeguro(entrada);
  return nodos.map(serializarNodo).join("");
}

/**
 * Extrae el texto plano limpio (sin etiquetas HTML) para vistas truncadas, tooltips o respaldos PDF.
 */
export function extraerTextoPlanoComercial(
  entrada?: string | null,
  separadorBloques = " "
): string {
  if (!entrada || !entrada.trim()) {
    return "";
  }

  const limpio = decodificarEntidadesBasicas(
    entrada
      .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<li\b[^>]*>/gi, "\n• ")
      .replace(/<\/(p|div|li|ul|ol|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  );

  return limpio
    .split(/\r?\n/)
    .map((linea) => linea.replace(/\s+/g, " ").trim())
    .filter((linea) => linea.length > 0 && linea !== "•")
    .join(separadorBloques);
}
