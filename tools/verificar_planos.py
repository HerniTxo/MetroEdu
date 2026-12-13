"""Fase 1. Audita las fuentes locales sin escribir en la carpeta original."""
import argparse
import hashlib
import json
import struct
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'Planos_3D_coches'
REFERENCE = ROOT / 'planos' / 'referencia.json'
STYLES = ('cad_line', 'livery_color')
FORMATIONS = {500: (4, 5), 550: (4,), 600: (5,)}
NS = '{http://www.w3.org/2000/svg}'


def check(ok, message):
    if not ok:
        raise ValueError(message)


def drawing(path, calibration, scale):
    svg = ET.parse(SOURCE / 'SVG' / path.with_suffix('.svg')).getroot()
    box = list(map(float, svg.attrib['viewBox'].split()))
    check(box == calibration['viewbox'], f'Encuadre SVG {path}')
    x, y, w, h = box
    check([-x * scale, -y * scale] == calibration['origin_px'], f'Origen {path}')
    with (SOURCE / 'PNG_Blueprints_3D' / path.with_suffix('.png')).open('rb') as f:
        header = f.read(24)
    check(header[:8] == b'\x89PNG\r\n\x1a\n' and header[12:16] == b'IHDR', f'PNG {path}')
    size = list(struct.unpack('>II', header[16:]))
    check(size == calibration['actual_px'] == calibration['px_size'] ==
          [w * scale, h * scale], f'Calibración PNG {path}')
    return svg


def shapes(svg, tag, fields):
    return {tuple(float(e.get(k, 0)) for k in fields.split()) for e in svg.iter(NS + tag)}


def normalize(car, geometry, views, scale):
    length = car['length']
    code = car['code']
    centers = car['bogie_centers']
    check(centers[1] - centers[0] == geometry['bogie_centers_distance'], code)
    check(len(views) == (6 if car['is_m'] else 5), f'Vistas {code}')
    result = dict(series=[int(s) for s in car['series'].split('-')],
                  longitud=length, tipo=car['car_type'], carpeta=car['folder'],
                  bogies=[], puertas=[], cubierta=[], bajos=[], vistas={})
    for x, kind in zip(centers, car['bogie_types'], strict=True):
        result['bogies'].append(dict(centroX=x, tipo=kind, bastidor=car['bogie_frame_length']))
    for i, x in enumerate(car['doors_x']):
        for side, offset in [('izquierdo', 1), ('derecho', 2)]:
            result['puertas'].append(dict(codigo=f'P{2*i+offset}', centroX=x, lado=side))
    for zone, key in [('cubierta', 'roof_items'), ('bajos', 'under_items')]:
        for x1, x2, y1, y2, *z, kind, ref, name in car[key]:
            check(0 <= x1 < x2 <= length and -geometry['half_width'] <= y1 < y2 <= geometry['half_width'],
                  f'Fuera de caja {code} {ref}')
            check((not z if zone == 'cubierta' else len(z) == 2 and 0 <= z[0] < z[1]), ref)
            result[zone].append(dict(codigo=ref, tipo=kind, nombre=name,
                                     x=[x1, x2], y=[y1, y2], z=z or None))
    for view in views:
        name = view['view']
        layers = None
        for style in STYLES:
            path = Path(style, car['folder'], name)
            svg = drawing(path, view, scale)
            groups = [g.get('id') for g in svg.iter(NS + 'g') if g.get('id')]
            check(layers is None or layers == groups, f'Capas {path}')
            layers = groups
            rects = shapes(svg, 'rect', 'x y width height')
            if name.startswith('alzado_'):
                def project(x):
                    return length - x if name == 'alzado_derecho' else x
                width = geometry['passenger_door_width']
                bottom = geometry['floor_height_z']
                top = geometry['window_top_z']
                for x in car['doors_x']:
                    check((project(x)-width/2, -top, width, top-bottom) in rects, f'Puerta {path} {x}')
                wheels = shapes(svg, 'circle', 'cx cy r')
                r = geometry['wheel_diameter_new']/2
                for center in centers:
                    for sign in (-1, 1):
                        x = center + sign * geometry['bogie_wheelbase']/2
                        check((project(x), -r, r) in wheels, f'Rueda {path} {x}')
            if name.startswith('planta_'):
                zone = 'cubierta' if name == 'planta_cubierta' else 'bajos'
                for item in result[zone]:
                    a, b = item['x']
                    c, d = item['y']
                    match = (a, -d, b-a, d-c) in rects
                    check(match or zone == 'cubierta', f"Huella {path} {item['codigo']}")
                    check(item.get('rectanguloSVG', match) == match, f'Acabados {path}')
                    item['rectanguloSVG'] = match
        result['vistas'][name] = dict(encuadre=view['viewbox'], origenPx=view['origin_px'],
                                     pixeles=view['actual_px'], capas=layers)
    return result


def audit():
    data = json.loads((SOURCE / 'cotas_maestras.json').read_bytes())
    check(data['units'] == 'millimeters' and data['png_scale_px_per_mm'] == .5, 'Escala')
    g = data['shared_geometry']
    cars = {k: normalize(c, g, data['png_calibration'][k], data['png_scale_px_per_mm'])
            for k, c in data['cars'].items()}
    check(len(cars) == 6 and sum(len(c['vistas']) for c in cars.values()) == 32, 'Inventario')
    trains = []
    for series, counts in FORMATIONS.items():
        by_type = {c['tipo']: c['longitud'] for c in cars.values() if series in c['series']}
        check(('R' in by_type) == (series != 550), f'Remolque UT {series}')
        for count in counts:
            order = 'MNNM' if count == 4 else 'MNRNM'
            length = sum(by_type[k] for k in order) + (count-1)*g['inter_car_gap']
            check(length == (72120 if count == 4 else 90060), f'Longitud UT {series}')
            check(any('-'.join(order) in t and f'{length//1000}.{length%1000:03d}' in t
                      for t in data['compositions'][f'S{series}']), f'Composición UT {series}')
            trains.append(dict(serie=series, orden=order, longitud=length))
    hashes = {p.relative_to(SOURCE).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in sorted(SOURCE.rglob('*')) if p.is_file()}
    check(len(hashes) == 132, 'Ha cambiado el inventario de fuentes')
    return dict(unidad='mm', pxPorMm=.5, geometria=g, composiciones=trains, coches=cars, sha256=hashes)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--registrar', action='store_true', help='Crear la referencia inicial una sola vez')
    args = parser.parse_args()
    current = audit()
    if args.registrar:
        with REFERENCE.open('x', encoding='utf-8', newline='\n') as f:
            json.dump(current, f, ensure_ascii=False, indent=2)
            f.write('\n')
    previous = json.loads(REFERENCE.read_bytes())
    changed = [p for p in previous['sha256'].keys() | current['sha256'].keys()
               if previous['sha256'].get(p) != current['sha256'].get(p)]
    check(not changed, f'Fuentes modificadas {changed}')
    check(current == previous, 'La normalización difiere de la referencia')
    print('132 fuentes, 32 vistas en dos acabados, 6 coches y 4 composiciones comprobados.')
    for key, c in current['coches'].items():
        pending = [i['codigo'] for i in c['cubierta'] if not i['rectanguloSVG']]
        print(key, len(c['bajos']), 'bajos,', len(c['cubierta']), 'cubierta. Sin rectángulo propio:', *pending)
