"""
pdfutil.py — Utilidades para el PDF de la documentación (requiere pypdf).

  python pdfutil.py paginas  documento.pdf          → JSON con la página de cada título y figura
  python pdfutil.py metadatos entrada.pdf salida.pdf → copia el PDF con título, autor, tema y palabras clave
"""
import json
import re
import sys

from pypdf import PdfReader, PdfWriter


def paginas(ruta):
    r = PdfReader(ruta)
    titulos = {}

    def recorrer(items):
        for it in items:
            if isinstance(it, list):
                recorrer(it)
            else:
                t = " ".join(str(it.title).split())
                titulos.setdefault(t, r.get_destination_page_number(it) + 1)

    recorrer(r.outline)
    figuras = {}
    for i, pg in enumerate(r.pages):
        texto = pg.extract_text() or ""
        for m in re.finditer(r"Figura\s+(\d+)\.", texto):
            figuras.setdefault(m.group(1), i + 1)
    # ensure_ascii=True: los acentos viajan como \uXXXX y no dependen de la codificación de la consola
    print(json.dumps({"titulos": titulos, "figuras": figuras, "total": len(r.pages)}, ensure_ascii=True))


def metadatos(entrada, salida):
    r = PdfReader(entrada)
    w = PdfWriter(clone_from=r)
    w.add_metadata({
        "/Title": "Distribuciones de Probabilidad — Documentación del proyecto",
        "/Author": "Rodrigo Rios",
        "/Subject": "Calculadora web de distribuciones de probabilidad: elaboración, tecnologías, funcionalidades y pruebas",
        "/Keywords": "probabilidad, estadística, distribuciones, normal, binomial, PWA, JavaScript, KaTeX",
        "/Creator": "docs/build/pdf.mjs (Microsoft Edge / Chromium)",
    })
    w.page_mode = "/UseOutlines"
    with open(salida, "wb") as f:
        w.write(f)


if __name__ == "__main__":
    if sys.argv[1] == "paginas":
        paginas(sys.argv[2])
    elif sys.argv[1] == "metadatos":
        metadatos(sys.argv[2], sys.argv[3])
    else:
        raise SystemExit("Uso: pdfutil.py paginas|metadatos ...")
