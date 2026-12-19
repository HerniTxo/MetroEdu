export function modelo(T,ficha={}){
  const raiz=new T.Group();
  const grisMat=new T.MeshStandardMaterial({color:0x4b5158,roughness:.42,metalness:.14});
  const ranuraMat=new T.MeshStandardMaterial({color:0x2b3036,roughness:.6,metalness:.1});
  const cremaMat=new T.MeshStandardMaterial({color:0xd8d3c8,roughness:.46,metalness:.06});
  const palancaMat=new T.MeshStandardMaterial({color:0xe6e1d6,roughness:.36,metalness:.06});
  const rojoMat=new T.MeshStandardMaterial({color:0xd91c1c,roughness:.38,metalness:.1});
  const amarilloMat=new T.MeshStandardMaterial({color:0xeab308,roughness:.38,metalness:.1});
  const verdeMat=new T.MeshStandardMaterial({color:0x16a34a,roughness:.38,metalness:.1});

  function caja(padre,w,h,d,x,y,z,mat,bisel=.015){
    const a=w/2-bisel, k=h/2-bisel;
    const s=new T.Shape();
    s.moveTo(-a,-k);s.lineTo(a,-k);s.lineTo(a,k);s.lineTo(-a,k);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:Math.max(.004,d-2*bisel),bevelEnabled:bisel>0,bevelSize:bisel,bevelThickness:bisel,bevelSegments:2});
    g.center();
    const m=new T.Mesh(g,mat);
    m.position.set(x,y,z);
    padre.add(m);
    return m;
  }

  function planoTexto(w,h,x,y,z,dibujar){
    let mat;
    if(typeof document!=='undefined'){
      const cv=document.createElement('canvas');
      cv.width=Math.round(w*512);
      cv.height=Math.round(h*512);
      const ctx=cv.getContext('2d');
      dibujar(ctx,cv.width,cv.height);
      const tex=new T.CanvasTexture(cv);
      tex.colorSpace=T.SRGBColorSpace;
      mat=new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.1,roughness:.35,metalness:.05});
    }else{
      mat=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.9});
    }
    const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    m.position.set(x,y,z);
    raiz.add(m);
    return m;
  }

  // Carcasa principal con hueco central real (winW = 0.40, winH = 0.68 centrado en y = -0.17).
  const w=1.95, yTop=.68, yBot=-.78, d=.24;
  const winW=.40, winCy=-.17, winTop=.17, winBot=-.51;
  caja(raiz,w,yTop-winTop,d,0,(yTop+winTop)/2,0,grisMat,.016);             // Franja superior
  caja(raiz,w,winBot-yBot,d,0,(winBot+yBot)/2,0,grisMat,.016);             // Franja inferior
  caja(raiz,(w-winW)/2,winTop-winBot,d,-(w+winW)/4,winCy,0,grisMat,.012); // Lateral izq
  caja(raiz,(w-winW)/2,winTop-winBot,d,(w+winW)/4,winCy,0,grisMat,.012);  // Lateral der
  caja(raiz,winW+.06,winTop-winBot+.06,.06,0,winCy,-d/2+.03,grisMat,.006); // Fondo de la carcasa

  // Ranuras horizontales oscuras en frente y costados (evitando el hueco central).
  for(const y of [winTop,-.05,-.29,winBot]){
    if(y===winTop||y===winBot){
      caja(raiz,w+.006,.018,d+.004,0,y,0,ranuraMat,0);
    }else{
      const sideW=(w-winW)/2-.02;
      for(const s of [-1,1]){
        caja(raiz,sideW,.018,d+.004,s*(winW/2+sideW/2+.02),y,0,ranuraMat,0);
      }
    }
  }

  // Banda superior roja ABB + filete plateado + SACE S3 (arranca al ras superior).
  const bandW=w-.01, bandH=.23, bandY=yTop-bandH/2;
  caja(raiz,bandW,bandH,.02,0,bandY,d/2+.006,rojoMat,.004);
  planoTexto(bandW-.008,bandH-.008,0,bandY,d/2+.017,(c,cw,ch)=>{
    c.fillStyle='#dc1e1e';
    c.fillRect(0,0,cw,ch);
    // Filete inferior plateado
    c.fillStyle='#e2e5e8';
    c.fillRect(0,ch*.80,cw,ch*.20);
    // Logotipo ABB estilizado (letras cortadas)
    c.fillStyle='#ffffff';
    c.font=`900 ${Math.round(ch*.64)}px Arial, sans-serif`;
    c.textBaseline='middle';
    c.fillText('ABB',cw*.04,ch*.43);
    // Cortes horizontales característicos de ABB
    c.fillStyle='#dc1e1e';
    c.fillRect(cw*.03,ch*.38,cw*.19,ch*.045);
    c.fillRect(cw*.08,ch*.10,cw*.009,ch*.66);
    c.fillRect(cw*.132,ch*.10,cw*.009,ch*.66);
    c.fillRect(cw*.184,ch*.10,cw*.009,ch*.66);
    // Texto SACE S3
    c.fillStyle='#ffffff';
    c.font=`700 ${Math.round(ch*.46)}px Arial, sans-serif`;
    c.textAlign='right';
    c.fillText('SACE S3',cw*.96,ch*.43);
  });

  // Etiquetas blancas I / on / O / off junto al hueco central.
  planoTexto(.28,.18,-.40,.06,d/2+.004,(c,cw,ch)=>{
    c.fillStyle='#ffffff';c.font=`500 ${Math.round(ch*.78)}px Arial, sans-serif`;
    c.textAlign='center';c.textBaseline='middle';c.fillText('I',cw/2,ch/2);
  });
  planoTexto(.28,.18,-.40,-.40,d/2+.004,(c,cw,ch)=>{
    c.fillStyle='#ffffff';c.font=`500 ${Math.round(ch*.78)}px Arial, sans-serif`;
    c.textAlign='center';c.textBaseline='middle';c.fillText('O',cw/2,ch/2);
  });
  planoTexto(.40,.18,.44,.06,d/2+.004,(c,cw,ch)=>{
    c.fillStyle='#ffffff';c.font=`italic 500 ${Math.round(ch*.74)}px Arial, sans-serif`;
    c.textAlign='center';c.textBaseline='middle';c.fillText('on',cw/2,ch/2);
  });
  planoTexto(.40,.18,.44,-.40,d/2+.004,(c,cw,ch)=>{
    c.fillStyle='#ffffff';c.font=`italic 500 ${Math.round(ch*.74)}px Arial, sans-serif`;
    c.textAlign='center';c.textBaseline='middle';c.fillText('off',cw/2,ch/2);
  });

  // Marco de colores alrededor del hueco central.
  const fZ=d/2+.009, t=.038, fD=.032;
  // U invertida roja (arriba)
  caja(raiz,winW+2*t,t,fD,0,winTop+t/2-.01,fZ,rojoMat,.004);
  caja(raiz,t,.23,fD,-winW/2-t/2+.01,.055,fZ,rojoMat,.004);
  caja(raiz,t,.23,fD,winW/2+t/2-.01,.055,fZ,rojoMat,.004);
  // Franja amarilla (centro izquierda) y verde (centro derecha)
  caja(raiz,t,.22,fD,-winW/2-t/2+.01,-.17,fZ,amarilloMat,.004);
  caja(raiz,t,.22,fD,winW/2+t/2-.01,-.17,fZ,verdeMat,.004);
  // U verde (abajo)
  caja(raiz,t,.23,fD,-winW/2-t/2+.01,-.395,fZ,verdeMat,.004);
  caja(raiz,t,.23,fD,winW/2+t/2-.01,-.395,fZ,verdeMat,.004);
  caja(raiz,winW+2*t,t,fD,0,winBot-t/2+.01,fZ,verdeMat,.004);

  // Fondo y raíles interiores crema del hueco.
  const lipH=.026;
  caja(raiz,winW-.02,winTop-winBot-.02,.04,0,winCy,.02,cremaMat,.004);
  caja(raiz,winW-.05,.016,.008,0,winCy,.042,ranuraMat,0);
  for(const s of [-1,1]){
    caja(raiz,.026,winTop-winBot-.01,.14,s*(winW/2-.013),winCy,.065,cremaMat,.004);
  }
  caja(raiz,winW-.02,lipH,.14,0,winTop-lipH/2,.065,cremaMat,.004);
  caja(raiz,winW-.02,lipH,.14,0,winBot+lipH/2,.065,cremaMat,.004);

  // Conjunto móvil de la palanca deslizante (subido = true -> I / on; subido = false -> O / off).
  const palW=winW-.064, palH=.15, palD=.24;
  const yArriba=(winTop-lipH)-palH/2;
  const yAbajo=(winBot+lipH)+palH/2;
  const accion=new T.Group();
  accion.name='accion';
  caja(accion,palW,palH,palD,0,0,.16,palancaMat,.016);
  accion.position.set(0,ficha.subido?yArriba:yAbajo,0);
  raiz.add(accion);

  return raiz;
}
