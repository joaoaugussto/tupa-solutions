import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SpotLight,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";

import { PARADAS, TROCA } from "@/components/site/telas";

const trava = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const trecho = (p: number, a: number, b: number) => trava((p - a) / (b - a));
const suave = (t: number) => t * t * (3 - 2 * t);
const saida = (t: number) => 1 - Math.pow(1 - t, 3);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function cantos(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function placa(w: number, h: number, r: number, prof: number, chanfro: number) {
  const g = new ExtrudeGeometry(cantos(w - chanfro * 2, h - chanfro * 2, r - chanfro), {
    depth: prof - chanfro * 2,
    bevelEnabled: true,
    bevelSize: chanfro,
    bevelThickness: chanfro,
    bevelSegments: 5,
    curveSegments: 20,
  });
  g.translate(0, 0, -(prof - chanfro * 2) / 2);
  return g;
}

function face(w: number, h: number, r: number) {
  const g = new ShapeGeometry(cantos(w, h, r), 16);
  const pos = g.attributes["position"]!;
  const uv = g.attributes["uv"]!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}

/** Tela que desliza de um print para o outro, como num aparelho de verdade. */
function materialTela(vertical: boolean) {
  return new ShaderMaterial({
    uniforms: {
      a: { value: null as Texture | null },
      b: { value: null as Texture | null },
      t: { value: 0 },
      brilho: { value: 0 },
      eixo: { value: vertical ? 1 : 0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `
      uniform sampler2D a; uniform sampler2D b; uniform float t; uniform float brilho; uniform float eixo;
      varying vec2 vUv;
      void main(){
        float c = mix(vUv.x, 1. - vUv.y, eixo);
        float corte = 1. - t;
        vec2 uvA = vUv + mix(vec2(t * .28, 0.), vec2(0., -t * .28), eixo);
        vec2 uvB = vUv - mix(vec2(corte, 0.), vec2(0., -corte), eixo);
        vec3 cor = c < corte ? texture2D(a, clamp(uvA, 0., 1.)).rgb * (1. - t * .55) : texture2D(b, clamp(uvB, 0., 1.)).rgb;
        cor += vec3(.35) * smoothstep(.02, 0., abs(c - corte)) * step(.001, t) * step(t, .999);
        gl_FragColor = vec4(cor * brilho, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Grão do metal: anodizado (pontilhado) ou escovado (riscos no comprimento). */
function grao(escovado: boolean) {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const img = g.createImageData(n, n);
  const linhas = Array.from({ length: n }, () => Math.random());
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = escovado ? linhas[x]! * 0.75 + Math.random() * 0.25 : Math.random();
      const k = (y * n + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 150 + v * 105;
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(escovado ? 3 : 2.2, escovado ? 0.6 : 2.2);
  t.anisotropy = 8;
  return t;
}

/**
 * Estúdio de foto: sala preta com refletores compridos. É o contraste entre o
 * preto e a faixa de luz que faz o olho ler "metal" em vez de "plástico".
 */
function estudio() {
  const sala = new Scene();
  const luz = (
    w: number,
    h: number,
    forca: number,
    x: number,
    y: number,
    z: number,
    cor = 0xffffff,
  ) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(forca), side: DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sala.add(m);
  };
  sala.background = new Color(0x020303);
  luz(9, 1.6, 9, 0, 8, 3);
  luz(1.1, 10, 14, -8, 1, 3.5);
  luz(0.5, 10, 10, 8.5, 0, 2);
  luz(5, 5, 1.1, 3, 3, 9);
  luz(12, 0.7, 3, 0, -7, 4);
  luz(1.4, 7, 5, 5, 2, -8, 0xcfe0ff);
  luz(1.4, 7, 5, -5, 2, -8, 0xffd9a8);
  return sala;
}

function texturaLetreiro(texto: string, topo: string, base: string) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const fonte = '800 400px "Mona Sans Variable", system-ui, sans-serif';
  g.font = fonte;
  g.letterSpacing = "-20px";
  c.width = Math.ceil(g.measureText(texto).width) + 40;
  c.height = 520;
  g.font = fonte;
  g.letterSpacing = "-20px";
  const cor = g.createLinearGradient(0, 80, 0, 480);
  cor.addColorStop(0, topo);
  cor.addColorStop(1, base);
  g.fillStyle = cor;
  g.fillText(texto, 20, 390);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return { t, razao: c.width / c.height };
}

function texturaPoca() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "#ffffff");
  r.addColorStop(0.45, "#8a8a8a");
  r.addColorStop(0.8, "#1c1c1c");
  r.addColorStop(1, "#000000");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

export type Palco = {
  quadro: (p: number, dt: number) => void;
  medir: () => void;
  girar: (dx: number) => void;
  mirar: (x: number, y: number) => void;
  destruir: () => void;
};

export function criarPalco(
  canvas: HTMLCanvasElement,
  imagens: { celular: string[]; notebook: string[]; emblema: string },
  aoCarregar: () => void,
): Palco {
  const render = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  render.toneMapping = ACESFilmicToneMapping;
  render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true;
  render.shadowMap.type = PCFSoftShadowMap;
  const cena = new Scene();
  const pmrem = new PMREMGenerator(render);
  const sala = estudio();
  const ambiente = pmrem.fromScene(sala, 0.012).texture;
  cena.environment = ambiente;
  cena.environmentIntensity = 0.85;
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 12);

  cena.add(new AmbientLight(0xffffff, 0.05));
  // Luz principal: vem do alto, à frente, e projeta a sombra na parede e no teclado.
  const chave = new SpotLight(0xffffff, 520, 40, 0.42, 0.9, 1.7);
  chave.castShadow = true;
  chave.shadow.mapSize.set(1024, 1024);
  chave.shadow.camera.near = 4;
  chave.shadow.camera.far = 24;
  chave.shadow.bias = -0.0006;
  chave.shadow.normalBias = 0.02;
  chave.shadow.radius = 11;
  cena.add(chave, chave.target);
  const contra = new PointLight(0xb07cff, 60, 22);
  contra.position.set(4, 2, -1.2);
  cena.add(contra);
  const quente = new PointLight(0xff9a1a, 6, 18);
  quente.position.set(-4.5, -2.5, 1.5);
  cena.add(quente);

  const carregador = new TextureLoader();
  let faltam = imagens.celular.length + imagens.notebook.length;
  const carregar = (src: string) => {
    const t = carregador.load(src, () => {
      if (--faltam === 0) aoCarregar();
    });
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = Math.min(16, render.capabilities.getMaxAnisotropy());
    t.minFilter = LinearMipmapLinearFilter;
    return t;
  };
  const texCel = imagens.celular.map(carregar);
  const texNote = imagens.notebook.map(carregar);
  const texEmblema = carregador.load(imagens.emblema);
  texEmblema.colorSpace = SRGBColorSpace;

  const escovado = grao(true);
  const pontilhado = grao(false);
  // Sem verniz no metal: era ele que dava cara de plástico.
  const metal = new MeshPhysicalMaterial({
    color: 0x6f7a75,
    metalness: 1,
    roughness: 0.34,
    roughnessMap: escovado,
    bumpMap: escovado,
    bumpScale: 0.25,
    anisotropy: 0.55,
  });
  const aluminio = new MeshPhysicalMaterial({
    color: 0x59635f,
    metalness: 1,
    roughness: 0.52,
    roughnessMap: pontilhado,
    bumpMap: pontilhado,
    bumpScale: 0.35,
  });
  const fio = new MeshStandardMaterial({ color: 0xc9d2ce, metalness: 1, roughness: 0.16 });
  const vidroCostas = new MeshPhysicalMaterial({
    color: 0x03140d,
    metalness: 0.2,
    roughness: 0.42,
    roughnessMap: pontilhado,
    clearcoat: 0.55,
    clearcoatRoughness: 0.35,
  });
  const lenteVidro = new MeshPhysicalMaterial({
    color: 0x010203,
    metalness: 0,
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });
  const preto = new MeshStandardMaterial({ color: 0x020303, roughness: 0.32, metalness: 0 });
  const borracha = new MeshStandardMaterial({ color: 0x0a0d0c, roughness: 0.85, metalness: 0 });
  // Só soma o reflexo do estúdio por cima da tela, sem lavar o print.
  const reflexo = new MeshPhysicalMaterial({
    color: 0x000000,
    metalness: 0,
    roughness: 0.34,
    // Sem envMap próprio o three ignora envMapIntensity e usa a força da cena.
    envMap: ambiente,
    envMapIntensity: 0.3,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  // As lâmpadas não aparecem no vidro (viravam um ponto estourado em cima do print).
  reflexo.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <lights_fragment_begin>",
      `#include <lights_fragment_begin>
      reflectedLight.directSpecular = vec3(0.);
      reflectedLight.directDiffuse = vec3(0.);`,
    );
  };
  const materialEmblema = new MeshStandardMaterial({
    map: texEmblema,
    transparent: true,
    metalness: 0.55,
    roughness: 0.34,
  });

  /* ---- Celular ---- */
  const celular = new Group();
  {
    const w = 1.62;
    const h = 3.42;
    const prof = 0.17;
    celular.add(new Mesh(placa(w, h, 0.25, prof, 0.035), metal));
    // Emendas da antena e entrada do cabo: detalhe pequeno que tira o ar de maquete.
    for (const y of [1.28, -1.28]) {
      const emenda = new Mesh(new BoxGeometry(w + 0.004, 0.022, prof * 0.82), borracha);
      emenda.position.y = y;
      celular.add(emenda);
    }
    const cabo = new Mesh(new BoxGeometry(0.2, 0.02, 0.055), preto);
    cabo.position.y = -h / 2 + 0.004;
    celular.add(cabo);
    const frente = new Mesh(face(w - 0.05, h - 0.05, 0.225), preto);
    frente.position.z = prof / 2 + 0.001;
    celular.add(frente);
    const costas = new Mesh(face(w - 0.05, h - 0.05, 0.225), vidroCostas);
    costas.position.z = -prof / 2 - 0.001;
    costas.rotation.y = Math.PI;
    celular.add(costas);
    const marca = new Mesh(new PlaneGeometry(0.78, 0.78), materialEmblema);
    marca.position.set(0, -0.1, -prof / 2 - 0.004);
    marca.rotation.y = Math.PI;
    celular.add(marca);
    const ilha = new Mesh(placa(0.6, 0.66, 0.16, 0.07, 0.015), metal);
    ilha.position.set(0.42, 1.26, -prof / 2 - 0.03);
    celular.add(ilha);
    const lente = new CylinderGeometry(0.1, 0.1, 0.05, 32);
    lente.rotateX(Math.PI / 2);
    for (const [x, y] of [
      [0.56, 1.42],
      [0.56, 1.1],
      [0.28, 1.26],
    ]) {
      const aro = new Mesh(new CylinderGeometry(0.118, 0.118, 0.04, 40).rotateX(Math.PI / 2), fio);
      aro.position.set(x!, y!, -prof / 2 - 0.07);
      const m = new Mesh(lente, lenteVidro);
      m.position.set(x!, y!, -prof / 2 - 0.077);
      celular.add(aro, m);
    }
    const botao = new BoxGeometry(0.03, 0.42, 0.07);
    const liga = new Mesh(botao, aluminio);
    liga.position.set(w / 2 + 0.008, 0.55, 0);
    celular.add(liga);
    const volume = new Mesh(new BoxGeometry(0.03, 0.7, 0.07), metal);
    volume.position.set(-w / 2 - 0.008, 0.7, 0);
    celular.add(volume);
  }
  const telaCel = materialTela(true);
  {
    const w = 1.51;
    const h = 1.51 * (1600 / 720);
    const tela = new Mesh(face(w, h - 0.05, 0.17), telaCel);
    tela.position.z = 0.0875;
    celular.add(tela);
    const vidro = new Mesh(face(1.57, 3.37, 0.225), reflexo);
    vidro.position.z = 0.089;
    celular.add(vidro);
    const camera2 = new Mesh(new CylinderGeometry(0.035, 0.035, 0.002, 24), preto);
    camera2.rotation.x = Math.PI / 2;
    camera2.position.set(0, h / 2 - 0.13, 0.0885);
    celular.add(camera2);
  }

  /* ---- Notebook ---- */
  const notebook = new Group();
  const tampa = new Group();
  const LN = 4.7;
  const PN = 3.05;
  {
    const base = new Mesh(placa(LN, PN, 0.17, 0.13, 0.03), aluminio);
    base.rotation.x = -Math.PI / 2;
    notebook.add(base);
    const poco = new Mesh(face(4.12, 1.56, 0.06), borracha);
    poco.rotation.x = -Math.PI / 2;
    poco.position.set(0, 0.0665, -0.42);
    notebook.add(poco);

    // Teclas de verdade, em relevo, para a luz e a sombra terem onde pegar.
    const LT = 4.02;
    const alturaT = 0.285;
    const teclas: { x: number; z: number; w: number }[] = [];
    [14, 14, 13, 12, 9].forEach((n, l) => {
      const larguras = Array.from({ length: n }, (_, i) =>
        l === 4 && i === 4 ? 5 : l > 0 && (i === 0 || i === n - 1) ? 1.45 : 1,
      );
      const total = larguras.reduce((a, v) => a + v, 0);
      let x = -LT / 2;
      larguras.forEach((v) => {
        const w = (LT * v) / total;
        teclas.push({ x: x + w / 2, z: -0.42 - 0.6 + l * 0.3, w: w - 0.035 });
        x += w;
      });
    });
    const tecla = placa(0.25, alturaT - 0.03, 0.035, 0.04, 0.008);
    tecla.rotateX(-Math.PI / 2);
    const plastico = new MeshStandardMaterial({ color: 0x0d1110, roughness: 0.62 });
    const teclado = new InstancedMesh(tecla, plastico, teclas.length);
    const m4 = new Matrix4();
    teclas.forEach((t, i) => {
      m4.makeScale(t.w / 0.25, 1, 1).setPosition(t.x, 0.086, t.z);
      teclado.setMatrixAt(i, m4);
    });
    notebook.add(teclado);

    const toque = new Mesh(
      face(1.55, 0.92, 0.07),
      new MeshPhysicalMaterial({ color: 0x4b5551, metalness: 0.9, roughness: 0.3 }),
    );
    toque.rotation.x = -Math.PI / 2;
    toque.position.set(0, 0.0665, 0.93);
    const contorno = new Mesh(face(1.575, 0.945, 0.08), borracha);
    contorno.rotation.x = -Math.PI / 2;
    contorno.position.set(0, 0.0658, 0.93);
    notebook.add(contorno, toque);
    const dobradica = new Mesh(new CylinderGeometry(0.05, 0.05, LN * 0.72, 24), borracha);
    dobradica.rotation.z = Math.PI / 2;
    dobradica.position.set(0, 0.075, -PN / 2 + 0.03);
    notebook.add(dobradica);

    tampa.position.set(0, 0.075, -PN / 2 + 0.03);
    const corpo = new Mesh(placa(LN, PN - 0.06, 0.17, 0.08, 0.02), aluminio);
    corpo.position.set(0, (PN - 0.06) / 2, 0);
    tampa.add(corpo);
    const borda = new Mesh(face(LN - 0.06, PN - 0.12, 0.15), preto);
    borda.position.set(0, (PN - 0.06) / 2, 0.041);
    tampa.add(borda);
    const marca = new Mesh(new PlaneGeometry(0.72, 0.72), materialEmblema);
    marca.position.set(0, (PN - 0.06) / 2, -0.045);
    marca.rotation.y = Math.PI;
    tampa.add(marca);
    notebook.add(tampa);
  }
  const telaNote = materialTela(false);
  {
    const w = 4.5;
    const h = w * (873 / 1552);
    const tela = new Mesh(face(w, h, 0.05), telaNote);
    tela.position.set(0, (PN - 0.06) / 2 + 0.06, 0.044);
    tampa.add(tela);
    const vidro = new Mesh(face(LN - 0.06, PN - 0.12, 0.15), reflexo);
    vidro.position.set(0, (PN - 0.06) / 2, 0.046);
    tampa.add(vidro);
  }
  const eixoNote = new Group();
  eixoNote.add(notebook);
  notebook.position.y = -1.2;

  // A tela acesa ilumina o próprio teclado.
  const luzTela = new PointLight(0x9fc0ff, 0, 5, 1.6);
  luzTela.position.set(0, 1.2, 0.2);
  notebook.add(luzTela);

  for (const aparelho of [celular, eixoNote]) {
    aparelho.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const tela = o.material === telaCel || o.material === telaNote || o.material === reflexo;
      o.castShadow = !tela;
      o.receiveShadow = !tela;
    });
  }
  cena.add(celular, eixoNote);

  /* ---- Parede: poça de luz e letreiro que recebem a sombra do aparelho ---- */
  const poca = texturaPoca();
  const parede = new Mesh(
    new PlaneGeometry(13, 10),
    new MeshStandardMaterial({
      color: 0x2a2140,
      roughness: 0.95,
      alphaMap: poca,
      transparent: true,
      depthWrite: false,
    }),
  );
  parede.position.z = -2.1;
  parede.receiveShadow = true;
  cena.add(parede);
  const letreiro = (texto: string, topo: string, base: string, lado: number) => {
    const { t, razao } = texturaLetreiro(texto, topo, base);
    const uniforms = { uTela: { value: 1 }, uLado: { value: lado } };
    const mat = new MeshStandardMaterial({
      map: t,
      roughness: 0.8,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    // Some antes de chegar na coluna de texto.
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.fragmentShader = `uniform float uTela; uniform float uLado;\n${sh.fragmentShader}`.replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        float fx = gl_FragCoord.x / uTela;
        gl_FragColor.a *= uLado == 0. ? 1. : smoothstep(.32, .58, uLado > 0. ? fx : 1. - fx);`,
      );
    };
    const m = new Mesh(new PlaneGeometry(razao, 1), mat);
    m.position.z = -2;
    m.receiveShadow = true;
    m.renderOrder = 1;
    parede.renderOrder = 0;
    cena.add(m);
    return { m, mat, uniforms };
  };
  const letras = [
    letreiro("MechUp", "#a874ff", "#3a2266", 1),
    letreiro("Carnegie", "#5b9bff", "#1c3566", -1),
  ];

  let largo = true;
  let escala = 1;
  let escalaCel = 1.36;
  let centroY = 0;
  let giro = 0;
  let giroVel = 0;
  let mx = 0;
  let my = 0;
  let mxAlvo = 0;
  let myAlvo = 0;
  let tempo = 0;
  const roxo = new Color(0xb07cff);
  const azul = new Color(0x3f8cff);
  const paredeRoxa = new Color(0x2f2350);
  const paredeAzul = new Color(0x16294d);

  const medir = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    render.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 860 ? 1.6 : 1.8));
    render.setSize(w, h, false);
    camera.aspect = w / h;
    largo = w >= 1080;
    camera.updateProjectionMatrix();
    const altura = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const larguraMundo = altura * camera.aspect;
    escala = largo ? Math.min(1, larguraMundo / 10.2) : Math.min(1, larguraMundo / 3.4);
    escalaCel = escala * 1.36;
    centroY = 0;
    if (!largo) {
      // O texto ocupa a base da tela; o aparelho cabe no que sobra entre ele e a barra.
      const px = h / altura;
      const livre = Math.max(170, h - 318 - 84);
      escalaCel = Math.min(escala * 0.98, (livre * 0.97) / (3.42 * px));
      centroY = altura / 2 - (84 + livre / 2) / px;
    }
    letras.forEach(({ m, uniforms }, i) => {
      uniforms.uTela.value = canvas.width;
      uniforms.uLado.value = largo ? (i === 0 ? 1 : -1) : 0;
      const z = i === 0 ? -2 : -4.5;
      const longe = (12 - z) / 14;
      const alt = (largo ? 3.5 : 1.35) * escala * longe;
      m.scale.set(alt, alt, 1);
      m.position.z = z;
      m.position.y = largo ? 0 : centroY * longe;
    });
  };
  medir();

  const trocarTela = (
    mat: ShaderMaterial,
    texs: Texture[],
    paradas: readonly number[],
    p: number,
  ) => {
    let i = 0;
    let t = 0;
    for (let k = 1; k < paradas.length; k++) {
      const meio = (paradas[k - 1]! + paradas[k]!) / 2;
      const q = trecho(p, meio - 0.02, meio + 0.02);
      if (q > 0) {
        i = k - 1;
        t = q;
      }
    }
    if (t === 1 && i < texs.length - 1) {
      i += 1;
      t = 0;
    }
    mat.uniforms["a"]!.value = texs[i];
    mat.uniforms["b"]!.value = texs[Math.min(i + 1, texs.length - 1)];
    mat.uniforms["t"]!.value = suave(t);
  };

  return {
    medir,
    girar(dx) {
      giroVel += dx * 0.05;
    },
    mirar(x, y) {
      mxAlvo = x;
      myAlvo = y;
    },
    quadro(p, dt) {
      tempo += dt;
      const k = Math.min(1, dt * 5);
      mx += (mxAlvo - mx) * k;
      my += (myAlvo - my) * k;
      // Arrastar gira o aparelho; ao soltar ele volta de frente pelo caminho mais curto.
      giroVel += (-giro * 9 - giroVel * 3.2) * dt;
      giro += giroVel * dt;
      const flutua = Math.sin(tempo * 0.9) * 0.04;

      /* Celular: cai girando, liga a tela, passeia pelas telas e sai para cima */
      const entra = saida(trecho(p, 0, 0.15));
      const sai = suave(trecho(p, TROCA - 0.09, TROCA + 0.03));
      const lado = largo ? 1.95 : 0;
      const passo = trecho(p, 0.15, TROCA - 0.09);
      celular.visible = sai < 1;
      celular.scale.setScalar(escalaCel * mix(1.2, 1, entra));
      celular.position.set(
        lado + mix(-0.9, 0, entra) + sai * 1.2,
        (largo ? -0.16 : centroY) + mix(6, 0, entra) + sai * 6 + flutua,
        mix(-2, 0, entra) - sai * 1.5,
      );
      celular.rotation.set(
        mix(-1.1, 0.04, entra) + my * 0.12 - sai * 0.7,
        mix(-Math.PI * 4 - 0.5, 0, entra) +
          mix(-0.46, 0.34, suave(passo)) * entra +
          mx * 0.22 +
          giro +
          sai * Math.PI * 1.5,
        mix(0.9, 0.05, entra) - passo * 0.08 - sai * 0.5,
      );
      telaCel.uniforms["brilho"]!.value = suave(trecho(p, 0.09, 0.145)) * 1.12;
      trocarTela(telaCel, texCel, PARADAS[0], p);

      /* Notebook: sobe fechado mostrando o emblema, gira e abre a tampa */
      const sobe = saida(trecho(p, TROCA - 0.05, TROCA + 0.1));
      const abre = suave(trecho(p, TROCA + 0.035, TROCA + 0.14));
      const passoN = trecho(p, TROCA + 0.14, 1);
      eixoNote.visible = p > TROCA - 0.06;
      const eN = escala * (largo ? 1.08 : 0.6);
      eixoNote.scale.setScalar(eN);
      eixoNote.position.set(
        largo ? -1.72 * escala : 0,
        (largo ? -0.1 : centroY) + mix(-5.5, 0, sobe) + flutua,
        mix(-3, 0, sobe),
      );
      eixoNote.rotation.set(
        mix(0.95, largo ? 0.09 : 0.12, abre) + my * 0.08,
        mix(-Math.PI * 1.75, 0, sobe) + mix(0.36, -0.2, suave(passoN)) * abre + mx * 0.16 + giro,
        mix(0.35, 0, sobe),
      );
      tampa.rotation.x = mix(Math.PI / 2 - 0.005, -0.15, abre);
      telaNote.uniforms["brilho"]!.value = suave(trecho(p, TROCA + 0.085, TROCA + 0.135)) * 1.22;
      trocarTela(telaNote, texNote, PARADAS[1], p);

      const vira = trecho(p, TROCA - 0.05, TROCA + 0.05);
      contra.color.lerpColors(roxo, azul, vira);
      contra.position.x = mix(4.6, -5.6, vira);
      contra.position.y = mix(2, 3.4, vira);
      quente.position.x = mix(-2.4, 3.6, vira);
      // A pancada de luz quando cada aparelho chega.
      const chegada =
        Math.exp(-Math.pow((p - 0.135) / 0.018, 2)) +
        Math.exp(-Math.pow((p - TROCA - 0.09) / 0.018, 2));
      contra.intensity = mix(46, 34, vira) + chegada * 150;

      // A luz principal acompanha o aparelho e passeia com o cursor: a sombra anda junto.
      const cx = largo ? mix(1.95, -1.72 * escala, vira) : 0;
      const cy = largo ? 0 : centroY;
      chave.position.set(cx + mix(-4.4, 4.2, vira) - mx * 1.8, cy + 5.4 + my * 1.2, 8.5);
      chave.target.position.set(cx, cy - 0.2, -0.6);
      cena.environmentRotation.y = mx * 0.35 + giro * 0.15;
      const presente = Math.max(entra * (1 - sai), suave(trecho(p, TROCA, TROCA + 0.08)));
      // Fundo mais longe no notebook: a tampa inclina para trás e atravessaria a parede.
      const fundo = mix(-2.1, -4.6, vira);
      parede.position.set(cx * (1 - fundo / 12), cy * (1 - fundo / 12), fundo);
      parede.material.color.lerpColors(paredeRoxa, paredeAzul, vira);
      parede.material.opacity = presente * (largo ? 0.85 : 0.6);
      luzTela.intensity = abre * 3.2;

      letras.forEach(({ m, mat }, i) => {
        const [a, b] = i === 0 ? [0.1, TROCA - 0.08] : [TROCA + 0.07, 1.2];
        mat.opacity = 0.5 * suave(trecho(p, a!, a! + 0.05)) * (1 - suave(trecho(p, b!, b! + 0.04)));
        m.visible = mat.opacity > 0.01;
        const anda = trecho(p, a!, Math.min(1, b!));
        m.position.x = cx + mix(1.1, -1.1, anda) * (largo ? 1 : 0.5) + mx * 0.12;
      });

      render.render(cena, camera);
    },
    destruir() {
      cena.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      sala.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        o.material.dispose();
      });
      [
        ...texCel,
        ...texNote,
        texEmblema,
        ambiente,
        escovado,
        pontilhado,
        poca,
        ...letras.map((l) => l.mat.map!),
      ].forEach((t) => t.dispose());
      pmrem.dispose();
      render.dispose();
    },
  };
}
