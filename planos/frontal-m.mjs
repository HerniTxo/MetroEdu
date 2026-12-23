export const parabrisas={abajo:1810,arriba:3110,semiancho:990};
export const inicioCurvaFrontal=3350, alturaTecho=3550;
const avanceCurva=130;
export const pendienteFrontal=390/1690;
const puntosFrontal=[[820,150],[900,40],[1050,0],[1200,0],[1800,130]];

// Intersecciones del perfil YZ con el contorno delantero del alzado M.
export function proa(z) {
  if(z>=1800){
    const t=Math.max(0,Math.min(1,(z-inicioCurvaFrontal)/(alturaTecho-inicioCurvaFrontal)));
    return 130+(z-1800)*pendienteFrontal+avanceCurva*(1-Math.sqrt(1-t*t));
  }
  const i=puntosFrontal.findIndex(([alto])=>alto>=z);
  if (i===0) return puntosFrontal[0][1];
  const [a,x]=puntosFrontal[i-1], [b,y]=puntosFrontal[i];
  return x+(z-a)*(y-x)/(b-a);
}

export function normalFrontal(z) {
  const altura=alturaTecho-inicioCurvaFrontal;
  const t=(Math.max(inicioCurvaFrontal,z)-inicioCurvaFrontal)/altura;
  const coseno=Math.sqrt(Math.max(0,1-t*t));
  const ny=pendienteFrontal*coseno+avanceCurva/altura*t;
  const modulo=Math.hypot(coseno,ny);
  return [-coseno/modulo,ny/modulo,0];
}

