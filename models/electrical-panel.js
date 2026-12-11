const circuits = [
  ["Alimentación general", "Protege la entrada de alimentación del cuadro frente a sobrecargas y cortocircuitos."],
  ["Iluminación de cabina", "Protege el circuito que alimenta las luminarias del puesto de conducción."],
  ["Control de puertas", "Protege la alimentación eléctrica del sistema que gobierna la apertura y el cierre de las puertas."],
  ["Comunicaciones", "Protege la alimentación de los equipos de comunicación de a bordo."],
  ["Alumbrado de emergencia", "Protege el circuito que alimenta las luces de emergencia."],
  ["Ventilación", "Protege el circuito eléctrico de los ventiladores."],
  ["Circuito de mando", "Protege la alimentación de relés y otros elementos de control."],
  ["Señalización", "Protege la alimentación de los indicadores y avisos luminosos."],
  ["Alimentación auxiliar", "Protege una línea que distribuye energía a equipos auxiliares."],
  ["Control de freno", "Protege la alimentación de los elementos eléctricos de mando del freno."],
  ["Instrumentación", "Protege la alimentación de los equipos que muestran medidas al operador."],
  ["Cargador de batería", "Protege el circuito que suministra energía al cargador de la batería."],
  ["Climatización", "Protege la alimentación del sistema de climatización."],
  ["Tomas de servicio", "Protege el circuito que alimenta las tomas de uso auxiliar."],
  ["Extracción de aire", "Protege el circuito que alimenta los extractores de aire."],
  ["Iluminación del salón", "Protege el circuito que alimenta las luces de la zona de pasajeros."],
  ["Videovigilancia", "Protege la alimentación de las cámaras y del equipo de registro."],
  ["Reserva", "Posición prevista para incorporar un circuito adicional al cuadro."],
];

const breakers = circuits.map(([name, description], index) => ({
  id: 'Q' + String(index + 1).padStart(2, '0'),
  name,
  type: 'Interruptor magnetotérmico',
  description,
}));

const instruments = [
  { id: 'P01', name: 'Voltímetro', type: 'Instrumento de medida', description: 'Muestra la tensión eléctrica entre dos puntos del circuito. La escala está graduada en voltios.' },
  { id: 'H01', name: 'Piloto de servicio', type: 'Indicador luminoso', description: 'Se enciende cuando el circuito que supervisa recibe alimentación.' },
  { id: 'H02', name: 'Piloto de aviso', type: 'Indicador luminoso', description: 'Se enciende cuando el circuito de señalización detecta una condición que requiere atención.' },
  { id: 'K01', name: 'Contactor', type: 'Elemento de mando', description: 'Conecta o desconecta un circuito de potencia cuando su bobina recibe una señal eléctrica de mando.' },
];

function part(id, x, y, width, height, drawing) {
  return `<g data-component="${id}" transform="translate(${x} ${y})">
    ${drawing}<rect class="highlight" x="0" y="0" width="${width}" height="${height}" rx="4"/>
  </g>`;
}

function breakerRow(row, y, title) {
  const modules = breakers.slice(row * 6, row * 6 + 6).map(({ id }, index) =>
    part(id, 42 + index * 63, y + 22, 59, 60, `
      <rect x="2" y="1" width="55" height="57" rx="2" fill="url(#ceramic)" stroke="#55595b"/>
      <path d="M4 10h51" stroke="#ad493c" stroke-width="3"/>
      <path d="M5 15h17m15 0h17M6 48h14m18 0h15M6 52h14m18 0h15" stroke="#a1a39e"/>
      <rect x="19" y="18" width="21" height="26" rx="2" fill="#404749"/>
      <rect x="21" y="20" width="17" height="13" rx="2" fill="url(#switch)"/>
      <path d="M22 33h15" stroke="#828c8d"/>
      <text x="29.5" y="55" text-anchor="middle" fill="#303638" font-size="7" font-weight="700">${id}</text>`)).join('');

  return `<text x="40" y="${y + 11}" class="rail-label">${title}</text>
    <rect x="38" y="${y + 19}" width="382" height="66" rx="3" fill="#1d252b" stroke="#879196"/>
    <path d="M40 ${y + 52}h377" stroke="#71797d" stroke-width="24"/>
    ${modules}`;
}

const screws = [[21, 21], [437, 21], [21, 219], [437, 219], [21, 432], [437, 432]];
const screwDrawing = screws.map(([x, y]) =>
  `<g transform="translate(${x} ${y})"><circle r="5" fill="#5b686e" stroke="#c4cbd0"/><path d="m-2.5 2.5 5-5" stroke="#313c41"/></g>`).join('');

export default {
  id: 'CE-01',
  title: 'Cuadro eléctrico ferroviario',
  category: 'Sistemas eléctricos',
  summary: 'Explora el cuadro y selecciona sus componentes para conocer su función.',
  components: [...breakers, ...instruments],
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 484" aria-label="Cuadro eléctrico en vista frontal">
    <defs>
      <linearGradient id="metal" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#b2bdc3"/><stop offset=".48" stop-color="#89999f"/><stop offset="1" stop-color="#74858d"/>
      </linearGradient>
      <linearGradient id="ceramic" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f4f1e7"/><stop offset="1" stop-color="#babbb1"/>
      </linearGradient>
      <linearGradient id="switch" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#5a6265"/><stop offset="1" stop-color="#22282a"/>
      </linearGradient>
      <radialGradient id="green"><stop stop-color="#deffef"/><stop offset=".55" stop-color="#5be0a4"/><stop offset="1" stop-color="#207858"/></radialGradient>
      <radialGradient id="red"><stop stop-color="#ffd4cc"/><stop offset=".55" stop-color="#fa8174"/><stop offset="1" stop-color="#aa3b35"/></radialGradient>
      <style>
        .rail-label { font: 700 9px ui-monospace, monospace; letter-spacing: 1.4px; fill: #202b30; }
        .plate-label { font: 700 8px ui-monospace, monospace; fill: #222c30; text-anchor: middle; }
      </style>
    </defs>
    <g transform="translate(46 15)">
      <rect x="7" y="10" width="458" height="454" rx="11" fill="#090f18" opacity=".8"/>
      <rect width="458" height="454" rx="9" fill="#35464e" stroke="#0a1119" stroke-width="3"/>
      <rect x="6" y="5" width="446" height="443" rx="5" fill="url(#metal)" stroke="#c2cbd0"/>
      <rect x="13" y="12" width="432" height="429" rx="3" fill="none" stroke="#5d7079" opacity=".55"/>
      ${screwDrawing}
      <rect x="38" y="20" width="176" height="23" rx="2" fill="#243139"/>
      <text x="49" y="35" fill="#e1e9ed" font-family="monospace" font-size="10" letter-spacing="1.1">DISTRIBUCIÓN ELÉCTRICA</text>
      ${breakerRow(0, 51, '01  ·  SERVICIOS')}
      ${breakerRow(1, 142, '02  ·  MANDO Y CONTROL')}
      ${breakerRow(2, 233, '03  ·  SERVICIOS AUXILIARES')}
      <path d="M38 329h382" stroke="#65767e"/>
      <rect x="38" y="343" width="382" height="80" rx="3" fill="#7b8b92" stroke="#aab9bf"/>
      ${part('P01', 42, 347, 99, 72, `
        <rect x="2" y="2" width="95" height="63" rx="5" fill="#252e34"/>
        <path d="M18 45a33 33 0 0 1 63 0" fill="none" stroke="#d7e5df" stroke-width="2" stroke-dasharray="2 4"/>
        <text x="50" y="32" fill="#e0e9e9" text-anchor="middle" font-size="9">V</text>
        <path d="M50 49 67 26" stroke="#efa76a" stroke-width="2.5"/><circle cx="50" cy="49" r="4" fill="#a2afb4"/>
        <text x="50" y="60" fill="#e0e9e9" text-anchor="middle" font-size="8">P01</text>`)}
      ${part('H01', 156, 347, 56, 72, `
        <circle cx="28" cy="31" r="17" fill="#2f3e43" stroke="#b8c2c5"/>
        <circle cx="28" cy="31" r="12" fill="url(#green)"/>
        <text x="28" y="59" class="plate-label">H01</text>`)}
      ${part('H02', 222, 347, 56, 72, `
        <circle cx="28" cy="31" r="17" fill="#2f3e43" stroke="#b8c2c5"/>
        <circle cx="28" cy="31" r="12" fill="url(#red)"/>
        <text x="28" y="59" class="plate-label">H02</text>`)}
      ${part('K01', 293, 347, 119, 72, `
        <rect x="5" y="3" width="109" height="64" rx="4" fill="url(#ceramic)" stroke="#46525a"/>
        <path d="M13 21h93M13 47h93" stroke="#9eaaa9"/>
        <path d="M24 13h8m23 0h8m23 0h8M24 55h8m23 0h8m23 0h8" stroke="#4c575c" stroke-width="6"/>
        <rect x="42" y="26" width="35" height="16" rx="2" fill="#263337"/>
        <text x="59.5" y="37" fill="#eef5ef" font-size="8" text-anchor="middle">K01</text>`)}
    </g>
  </svg>`,
};
