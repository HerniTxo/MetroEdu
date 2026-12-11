function part(id, name, type, description, bounds, drawing) {
  const [x, y, width, height] = bounds;
  return {
    component: { id, name, type, description },
    drawing: `<g data-component="${id}">${drawing}
      <rect class="highlight" x="${x}" y="${y}" width="${width}" height="${height}" rx="4"/>
    </g>`,
  };
}

function bogie(x) {
  return `<g transform="translate(${x} 201)">
    <rect x="3" y="0" width="92" height="22" rx="6" fill="#343f4d"/>
    <circle cx="23" cy="21" r="13" fill="#18202c" stroke="#8f9aa7" stroke-width="2"/>
    <circle cx="75" cy="21" r="13" fill="#18202c" stroke="#8f9aa7" stroke-width="2"/>
    <path d="M37 9h24" stroke="#919ca8" stroke-width="4"/>
  </g>`;
}

function makeCar(series, hasCab) {
  const kind = hasCab ? 'Coche motor de cabeza' : 'Coche intermedio';
  const id = `UT-${series}-${hasCab ? 'M' : 'I'}`;
  const stripe = series === 500 ? '#cb3345' : '#dd4352';
  const nose = series === 500 ? 'M164 109H89Q66 109 54 138L39 183Q36 196 51 203H164Z'
    : 'M164 109H96Q67 109 53 131L35 178Q27 196 48 203H164Z';
  const parts = [
    ...(hasCab ? [
      part('CAB', 'Cabina de conducción', 'Conducción', 'Desde este puesto se gobiernan la marcha, el frenado y otros sistemas del tren.', [34, 106, 128, 99], `
        <path d="${nose}" fill="url(#body-metal)" stroke="#d3dae0" stroke-width="2"/>
        <path d="M85 120h54v33H65q4-18 20-33Z" fill="#1b3445" stroke="#607787" stroke-width="2"/>
        <path d="M47 176h115v15H41Z" fill="${stripe}"/>
        <rect x="43" y="184" width="11" height="5" rx="2" fill="#fff1bc"/>
      `),
    ] : [
      part('INT', 'Extremo de intercirculación', 'Caja del coche', 'Representa el extremo que enlaza con el coche contiguo en la composición.', [41, 106, 121, 99], `
        <rect x="47" y="109" width="117" height="94" rx="13" fill="url(#body-metal)" stroke="#d3dae0" stroke-width="2"/>
        <rect x="48" y="125" width="22" height="77" rx="4" fill="#35414d"/>
        <path d="M54 132v66m9-66v66" stroke="#76818b" stroke-width="2"/>
        <path d="M71 176h91v15H71Z" fill="${stripe}"/>
      `),
    ]),
    part('PUE', 'Puerta de viajeros', 'Acceso', 'Las hojas se abren en las paradas para permitir la entrada y salida de viajeros.', [248, 119, 68, 84], ''),
    part('SAL', 'Salón de viajeros', 'Caja del coche', 'Las ventanas delimitan la zona destinada a pasajeros. El dibujo muestra una vista lateral del coche.', [329, 125, 162, 34], ''),
    part('BG1', hasCab ? 'Bogie delantero del coche motor' : 'Bogie delantero', 'Rodadura',
      hasCab ? 'En un bogie motor la tracción pasa a las ruedas mediante los ejes. Aquí se representa el conjunto de forma esquemática.'
        : 'El bastidor del bogie soporta la caja y guía los ejes sobre los carriles.',
      [109, 201, 98, 36], bogie(109)),
    part('BG2', 'Bogie trasero', 'Rodadura', 'El bogie acompaña el trazado de la vía y forma parte del sistema de suspensión del coche.', [654, 201, 98, 36], bogie(654)),
    part('ACO', 'Acoplamiento entre coches', 'Acoplamiento', 'Une el coche con el siguiente elemento de la composición.', [797, 171, 53, 34], `
      <rect x="803" y="181" width="38" height="13" rx="4" fill="#818f9b"/>
      <rect x="832" y="176" width="15" height="23" rx="3" fill="#394554"/>
    `),
  ];

  const windows = [170, 335, 409, 573, 647].map((x) =>
    `<rect x="${x}" y="128" width="61" height="30" rx="6" fill="#233e50" stroke="#718493" stroke-width="2"/>`).join('');
  const doors = [252, 502, 727].map((x) => `<g transform="translate(${x} 122)">
    <rect width="60" height="79" rx="5" fill="#b9c3cc" stroke="#657380" stroke-width="2"/>
    <path d="M2 54h56v15H2Z" fill="${stripe}"/>
    <rect x="8" y="8" width="16" height="35" rx="4" fill="#233e50"/>
    <rect x="36" y="8" width="16" height="35" rx="4" fill="#233e50"/>
    <path d="M30 1v77" stroke="#637280" stroke-width="2"/>
  </g>`).join('');

  return {
    id,
    title: `Serie ${series} · ${kind}`,
    category: 'Metro Bilbao · CAF',
    view: 'Vista lateral',
    summary: 'Esquema orientativo del coche. Selecciona una pieza para explorar su función.',
    components: parts.map(({ component }) => component),
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 74 880 198" aria-label="Esquema lateral del coche">
      <defs><linearGradient id="body-metal" x2="0%" y2="100%">
        <stop stop-color="#f2f5f7"/><stop offset="1" stop-color="#a8b5c1"/>
      </linearGradient></defs>
      <path d="M33 237h814m-800 8h786" stroke="#637485" stroke-width="2"/>
      <rect x="155" y="109" width="655" height="94" rx="11" fill="url(#body-metal)" stroke="#d3dae0" stroke-width="2"/>
      <path d="M162 176h647v15H162Z" fill="${stripe}"/>
      ${windows}
      ${doors}
      <text x="400" y="188" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">METRO BILBAO · UT ${series}</text>
      ${parts.map(({ drawing }) => drawing).join('')}
    </svg>`,
  };
}

export const trainCars = [500, 600].flatMap((series) =>
  [makeCar(series, true), makeCar(series, false)]);
