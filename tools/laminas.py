"""Genera copias de consulta A3 para navegadores sin lector PDF."""
from pathlib import Path
import pypdfium2 as pdf

root = Path(__file__).resolve().parents[1]
output = root / 'planos' / 'laminas'
output.mkdir(exist_ok=True, parents=True)
with pdf.PdfDocument(str(next((root / 'Planos_3D_coches').glob('Planos*.pdf')))) as doc:
    for number, page in enumerate(doc, 1):
        page.render(scale=2.5).to_pil().save(output / f'{number}.webp', lossless=True, method=3)
