export function medirDedos(canvas, a, b) {
  const rect = canvas.getBoundingClientRect();
  const dx = b.clientX - a.clientX;
  const dy = b.clientY - a.clientY;
  return {
    mx: (a.clientX + b.clientX - rect.width) / 2 - rect.left,
    my: rect.top + (rect.height - a.clientY - b.clientY) / 2,
    dist: Math.max(1, Math.hypot(dx, dy)),
    ang: Math.atan2(dy, dx)
  };
}

// El umbral descarta giros accidentales durante un pellizco.
export function giroDedos(toque, actual) {
  if (actual.dist < 40) return 0;
  const diferencia = actual.ang - toque.ang;
  const giro = Math.atan2(Math.sin(diferencia), Math.cos(diferencia));
  if (!toque.girando) {
    toque.angAcum += giro;
    toque.girando = Math.abs(toque.angAcum) >= .14;
  }
  return toque.girando ? giro : 0;
}
