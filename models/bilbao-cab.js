const parts = [
  {
    id: 'CCTV', name: 'Monitores de cámaras', type: 'Videovigilancia',
    description: 'Las fotografías muestran dos monitores superpuestos con imágenes del interior de los coches.',
    bounds: [53, 141, 103, 169],
    drawing: `<rect x="55" y="143" width="99" height="165" rx="5" fill="#303941"/>
      ${[151, 229].map((y) => `<g transform="translate(63 ${y})">
        <rect width="83" height="67" rx="3" fill="#80b7c8"/>
        <path d="M3 63 29 28h25l26 35M17 7v46m49-46v46M41 8v44" fill="none" stroke="#d6ebed" stroke-width="2"/>
        <path d="M7 36h23m24 0h22" stroke="#315568" stroke-width="7"/>
      </g>`).join('')}`,
  },
  {
    id: 'COM', name: 'Comunicaciones', type: 'Equipo de cabina',
    description: 'El terminal con teclado y el auricular con cable forman parte del equipamiento de comunicaciones visible en las fotos.',
    bounds: [275, 160, 63, 135],
    drawing: `<rect x="283" y="165" width="46" height="118" rx="8" fill="#22282f" stroke="#89969e"/>
      <rect x="290" y="174" width="32" height="26" rx="2" fill="#566b73"/>
      <path d="M294 211h24m-24 13h24m-24 13h24m-24 13h24m-24 13h24" stroke="#bccacf" stroke-width="3" stroke-dasharray="4 4"/>`,
  },
  {
    id: 'PAN', name: 'Pantalla del pupitre', type: 'Visualización',
    description: 'La pantalla azul ocupa una posición central en el panel y presenta información al personal de conducción.',
    bounds: [350, 161, 130, 130],
    drawing: `<rect x="354" y="165" width="122" height="80" rx="4" fill="#20354b" stroke="#95a7b3"/>
      <rect x="360" y="171" width="110" height="68" rx="3" fill="#087dbd"/>
      <path d="M370 188h35m-35 9h70m-70 25h86" stroke="#bce9ff" stroke-width="2" stroke-dasharray="3 2"/>
      <rect x="354" y="256" width="122" height="30" rx="5" fill="#46576c"/>
      <path d="M361 265h111m-111 11h111" stroke="#ef7897" stroke-width="5" stroke-dasharray="5 4"/>`,
  },
  {
    id: 'VEL', name: 'Velocímetro', type: 'Instrumentación',
    description: 'El indicador circular muestra la velocidad del tren en kilómetros por hora.',
    bounds: [488, 164, 126, 128],
    drawing: gauge(551, 227, '#6dd28a', 'km/h'),
  },
  {
    id: 'IND', name: 'Panel de indicadores', type: 'Señalización',
    description: 'Los testigos del frontal muestran estados y avisos de distintos equipos del tren.',
    bounds: [625, 161, 157, 131],
    drawing: `<rect x="629" y="165" width="149" height="123" rx="4" fill="#687077"/>
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${644 + i % 3 * 43}" y="${178 + Math.floor(i / 3) * 17}" width="33" height="8" rx="2" fill="${i === 15 ? '#e5c950' : '#343c44'}"/>`).join('')}`,
  },
  {
    id: 'PRE', name: 'Manómetro', type: 'Instrumentación',
    description: 'El indicador circular del extremo derecho tiene una escala de presión.',
    bounds: [792, 164, 126, 128],
    drawing: gauge(855, 227, '#e66983', 'Presión'),
  },
  {
    id: 'PAL', name: 'Palanca del pupitre', type: 'Mando',
    description: 'Una de las palancas visibles en la consola azul. La ilustración representa su posición y forma aproximadas.',
    bounds: [629, 322, 106, 128],
    drawing: `<rect x="648" y="368" width="68" height="73" rx="12" fill="#174d92" stroke="#6fa5dc" stroke-width="3"/>
      <rect x="671" y="377" width="22" height="53" rx="9" fill="#182532"/>
      <path d="M683 410l-6-61" stroke="#a8acb3" stroke-width="9"/>
      <rect x="644" y="328" width="76" height="46" rx="12" fill="#252b32" stroke="#626c74" stroke-width="2"/>
      <path d="M655 338h52m-52 6h52m-52 6h52" stroke="#535c66"/>`,
  },
  {
    id: 'EXT', name: 'Extintor', type: 'Seguridad',
    description: 'El extintor portátil está sujeto a la pared lateral derecha de la cabina.',
    bounds: [973, 158, 66, 144],
    drawing: `<path d="M985 185q0-30 38-18" fill="none" stroke="#171e26" stroke-width="5"/>
      <rect x="990" y="180" width="34" height="112" rx="14" fill="#cf3d39"/>
      <rect x="993" y="220" width="28" height="39" fill="#e2ded1"/>
      <path d="M996 227h21m-21 6h21m-21 6h21" stroke="#70787d"/>
      <path d="M984 215h46" stroke="#30373d" stroke-width="8"/>`,
  },
];

function gauge(x, y, color, label) {
  return `<g transform="translate(${x} ${y})">
    <rect x="-58" y="-58" width="116" height="116" rx="6" fill="#292e36"/>
    <circle r="49" fill="#141b24" stroke="#aeb6ba" stroke-width="2"/>
    <path d="M-31 31A44 44 0 1 1 42 13" fill="none" stroke="${color}" stroke-width="5"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M0 -43v7" transform="rotate(${i * 26 - 130})" stroke="#dce1e4" stroke-width="2"/>`).join('')}
    <text y="25" text-anchor="middle" fill="#e5edf1" font-size="12">${label}</text>
  </g>`;
}

export default {
  id: 'CAB-BILBAO',
  title: 'Serie 500 · Cabina de conducción',
  category: 'Metro Bilbao · CAF',
  view: 'Interior de la cabina',
  summary: 'Reconstrucción 2D del pupitre de la serie 500 a partir de las fotografías de la cabina.',
  components: parts.map(({ bounds, drawing, ...component }) => component),
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 500" aria-label="Pupitre de conducción visto desde el interior">
    <path d="M31 108 75 20h846l47 88v241H31Z" fill="#343a42" stroke="#72808c" stroke-width="3"/>
    <path d="M95 25h807l34 83H54Z" fill="#182b34"/>
    <path d="M422 104 501 25m64 79-31-79" stroke="#799097" stroke-width="4" opacity=".8"/>
    <path d="M938 110h115v263H938Z" fill="#9a9e9d"/>
    <path d="M41 129Q297 106 934 122v208H41Z" fill="#505760" stroke="#242b33" stroke-width="5"/>
    <rect x="171" y="156" width="89" height="145" rx="6" fill="#303640"/>
    <path d="M180 199h71v68h-71Z" fill="#808c96"/>
    <rect x="275" y="121" width="657" height="32" rx="5" fill="#333940"/>
    ${Array.from({ length: 20 }, (_, i) => `<rect x="${285 + i * 32}" y="128" width="18" height="15" rx="2" fill="${['#79c962', '#d2a03e', '#e08b2c', '#d75558'][i % 4]}"/>`).join('')}
    <path d="M34 318Q406 295 839 322l117 22 73 43-19 71H89Q38 450 20 412Z" fill="#323a43"/>
    <path d="M34 319Q423 296 759 324l46 33-21 88H90Q41 440 24 402Z" fill="#075eb3" stroke="#358bdb" stroke-width="4"/>
    <rect x="74" y="345" width="33" height="71" rx="9" fill="#212731" transform="rotate(-16 90 380)"/>
    <path d="M98 410c18 46 62 25 40 4" fill="none" stroke="#26303a" stroke-width="5"/>
    <path d="M901 350h86l23 32-19 53h-96Z" fill="#eabf35"/>
    <circle cx="952" cy="388" r="13" fill="#bd4640"/>
    <circle cx="918" cy="371" r="8" fill="#242b33"/>
    ${parts.map(({ id, bounds: [x, y, width, height], drawing }) => `<g data-component="${id}">
      ${drawing}<rect class="highlight" x="${x}" y="${y}" width="${width}" height="${height}" rx="5"/>
    </g>`).join('')}
  </svg>`,
};
