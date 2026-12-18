// Blue Rudi in 3D, drawn the PlayStation 1 way: few triangles, tiny textures,
// points that snap to a coarse grid, and only 32 shades of each color.
import * as THREE from "./three.module.min.js";

const VERT = `
  uniform vec2 grid, shift; varying vec3 vUv; varying float vLight; varying float vRim;
  void main() {
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vLight = .66 + .46 * max(0., dot(n, normalize(vec3(-.45, .75, .65)))) - .12 * max(0., -n.y);
    vRim = max(0., dot(n, normalize(vec3(.8, .25, -.5))));
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    p.xy = floor(p.xy / p.w * grid + .5) / grid * p.w;      // the PS1 wobble
    gl_Position = p;
    vUv = vec3(uv + shift, 1.) * p.w;                        // and its swimming textures
  }`;
const FRAG = `
  uniform sampler2D map; uniform float lit, see; varying vec3 vUv; varying float vLight; varying float vRim;
  float bayer(vec2 p) { p = mod(p, 4.); float x = p.x, y = p.y;
    float a = mod(x, 2.), b = mod(y, 2.), c = floor(x / 2.), d = floor(y / 2.);
    return (4. * (2. * mod(a + b, 2.) + b) + 2. * mod(c + d, 2.) + d) / 16.; }
  void main() {
    vec4 t = texture2D(map, vUv.xy / vUv.z);
    vec3 c = t.rgb * mix(1., vLight, lit) + lit * vRim * vec3(.05, .20, .26);
    c = floor(c * 31. + bayer(floor(gl_FragCoord.xy))) / 31.;
    gl_FragColor = vec4(c, see > .5 ? t.a : 1.);
  }`;
const ease = (a, b, dt, speed = 9) => a + (b - a) * (1 - Math.exp(-dt * speed));

export class Rudi {
  constructor(canvas, { width = 240, height = 270 } = {}) {
    this.gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: false });
    this.gl.setSize(width, height, false);
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(26, width / height, 1, 40);
    this.cam.position.set(0, 1.75, 8.6); this.cam.lookAt(0, 1.56, 0);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.n = {}; this.rest = {}; this.pose = {};
    this.act = null; this.t = 0; this.mouth = 0; this.talking = false; this.blinkAt = 2;
    this.aim = { x: 0, y: 0 }; this.turn = 0; this.held = false;
    const D = window.RUDI_DATA, grid = new THREE.Vector2(width / 2, height / 2), mats = {};
    const mat = name => mats[name] ??= (() => {
      const img = new Image(), map = new THREE.Texture(img);
      map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false; map.wrapS = map.wrapT = THREE.RepeatWrapping;
      img.onload = () => { map.needsUpdate = true; }; img.src = D.tex[name];
      const clear = name === "glass" || name === "holo";
      return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: clear, depthWrite: !clear,
        uniforms: { map: { value: map }, grid: { value: grid }, shift: { value: new THREE.Vector2() }, lit: { value: clear || name === "glow" ? 0 : 1 }, see: { value: clear ? 1 : 0 } } });
    })();
    for (const o of D.nodes) {
      const g = this.n[o.name] = new THREE.Group(); g.rotation.order = "YXZ"; g.position.fromArray(o.at);
      (this.n[o.parent] || this.root).add(g); this.rest[o.name] = o.at;
      for (const [m, q] of Object.entries(o.parts)) {
        const b = new THREE.BufferGeometry();
        b.setAttribute("position", new THREE.Float32BufferAttribute(q.p, 3)); b.setAttribute("normal", new THREE.Float32BufferAttribute(q.n, 3)); b.setAttribute("uv", new THREE.Float32BufferAttribute(q.u, 2));
        g.add(new THREE.Mesh(b, mat(m)));
      }
    }
    this.mats = mats;
  }
  play(name) { this.act = { name, at: this.t }; }
  stop() { this.act = null; }

  // Where every joint should be right now. Numbers are radians: x nods, y turns, z tilts.
  target() {
    const t = this.t, s = Math.sin, p = {}, a = this.act, k = a ? t - a.at : 0;
    const set = (n, x = 0, y = 0, z = 0) => { p[n] = [x, y, z]; };
    const { x: lx, y: ly } = this.aim;
    set("Body", s(t * 1.9) * .012, 0, 0); set("Head", -ly * .22 + s(t * 1.9 + 1) * .015, lx * .42, s(t * .7) * .03);
    set("EarL", 0, 0, s(t * 2.3) > .97 ? -.22 : 0); set("EarR", 0, 0, s(t * 1.7 + 2) > .97 ? .22 : 0);
    set("ArmL", s(t * 1.9) * .04, 0, .30); set("ElbowL", -.18, 0, -.10); set("HandL"); set("PeaceL");
    set("ArmR", 0, 0, -.72 + s(t * 1.9) * .02); set("ElbowR", -.35, 0, 1.45); set("HandR", 0, 0, .2);
    set("LegL", 0, 0, .05); set("LegR", 0, 0, -.05); set("FootL"); set("FootR"); set("Hips");
    for (let i = 0; i < 5; i++) set("Tail" + i, i ? .20 + s(t * 1.6 - i * .6) * .07 : .02, (i ? -.10 : -1.0) + s(t * 1.6 - i * .7) * .13, 0);
    let y = 0, spin = this.turn, peace = false, squash = 1;
    const name = this.held ? "held" : a?.name;
    if (name === "wave") { set("ArmL", 0, 0, 1.4); set("ElbowL", 0, 0, .95 + s(k * 11) * .38); p.Head[2] += .12; if (k > 2.4) this.stop(); }
    if (name === "peace") { peace = true; set("ArmL", -.75, 0, 1.2); set("ElbowL", 0.25, -0.72, 1.21); set("PeaceL", 0, 0, -.12 + s(k * 5) * .05); p.Head[2] -= .12; if (k > 3.2) this.stop(); }
    if (name === "talk") {
      const g = s(k * 5.2), h = s(k * 3.7 + 1);
      set("ArmL", -.75 + g * .16, 0, .34); set("ElbowL", -1.15 + h * .4, 0, .25); set("ArmR", -.6 - h * .14, 0, -.3); set("ElbowR", -1.1 + g * .34, 0, -.1); set("HandR");
      p.Head[0] += s(k * 8) * .05; p.Head[2] += h * .07;
    }
    if (name === "dance") {
      const b = k * 7.5, q = s(b); y = Math.abs(s(b)) * .11; set("Body", 0, q * .28, q * .10); set("Hips", 0, -q * .4, -q * .12);
      set("ArmL", -.3, 0, 1.4 + q * .7); set("ElbowL", 0, 0, 1.0 - q * .7); set("ArmR", -.3, 0, -1.4 + q * .7); set("ElbowR", 0, 0, -1.0 - q * .7); set("HandR");
      set("LegL", -Math.max(0, q) * .5, 0, .12); set("LegR", -Math.max(0, -q) * .5, 0, -.12); p.Head = [Math.abs(q) * .16, 0, -q * .16]; if (k > 6.6) this.stop();
    }
    if (name === "flip") {
      const u = Math.min(1, k / 1.15), up = s(Math.PI * Math.min(1, Math.max(0, (u - .18) / .7)));
      y = up * 1.0; this.flip = -Math.PI * 2 * Math.min(1, Math.max(0, (u - .2) / .62)); squash = u < .18 ? 1 - u * .9 : u > .88 ? .84 + (u - .88) * 1.33 : 1;
      set("ArmL", -2.4 * up, 0, .4); set("ArmR", -2.4 * up, 0, -.4); set("ElbowR"); set("HandR"); set("LegL", -1.1 * up, 0, .1); set("LegR", -1.1 * up, 0, -.1);
      if (u >= 1) { this.flip = 0; this.stop(); }
    } else this.flip = 0;
    if (name === "walk") {
      const q = s(k * 9); y = Math.abs(Math.cos(k * 9)) * .05; set("LegL", q * .65, 0, 0); set("LegR", -q * .65, 0, 0); set("ArmL", -q * .7, 0, .16); set("ArmR", q * .7, 0, -.16);
      set("ElbowL", -.5); set("ElbowR", -.5); set("HandR"); p.Body = [.05, -q * .08, q * .03]; p.Head = [0, q * .04, -q * .05];
    }
    if (name === "held") {
      const q = s(t * 13); set("ArmL", 0, 0, 2.35 + q * .2); set("ElbowL", 0, 0, .3); set("ArmR", 0, 0, -2.35 + q * .2); set("ElbowR", 0, 0, -.3); set("HandR");
      set("LegL", q * .5, 0, .15); set("LegR", -q * .5, 0, -.15); p.Head = [-.15, 0, q * .05];
    }
    if (name === "think") { set("ArmL", -1.0, 0, -.1); set("ElbowL", -1.5, 0, -.55); p.Head = [-.16, .22, .13]; if (k > 2.6) this.stop(); }
    return { p, y, spin, peace, squash, name };
  }
  step(dt) {
    this.t += dt;
    const g = this.target(), fast = g.name === "held" || g.name === "walk" || g.name === "dance" || g.name === "flip" ? 18 : 10;
    for (const [n, r] of Object.entries(g.p)) { const o = this.n[n].rotation; o.x = ease(o.x, r[0], dt, fast); o.y = ease(o.y, r[1], dt, fast); o.z = ease(o.z, r[2], dt, fast); }
    this.n.HandL.visible = !g.peace; this.n.PeaceL.visible = g.peace; this.n.PeaceL.scale.setScalar(1.35); this.n.HandL.scale.setScalar(g.name === "wave" ? 1.3 : 1);
    this.root.rotation.y = ease(this.root.rotation.y, g.spin, dt, 8);
    this.root.position.y = g.y; this.root.scale.set(2 - g.squash, g.squash, 2 - g.squash);
    const f = this.flip || 0; this.root.rotation.x = f;                          // flips turn around his middle
    this.root.position.y += 1.3 * (1 - Math.cos(f)); this.root.position.z = -1.3 * Math.sin(f);
    for (const [n, m] of [["HoloL", 1], ["HoloR", -1]]) { const o = this.n[n]; o.position.y = this.rest[n][1] + Math.sin(this.t * 2 + m) * .025; o.visible = !(m > 0 && (g.peace || g.name === "wave")) && Math.sin(this.t * 31) * Math.sin(this.t * 1.3) < .93; }
    if (this.t > this.blinkAt) { this.shutTill = this.t + .12; this.blinkAt = this.t + 1.6 + Math.random() * 3.5; }
    this.mats.face.uniforms.shift.value.y = this.t < (this.shutTill || 0) || this.sleepy ? -.5 : 0;
    this.mats.mouth.uniforms.shift.value.y = -.25 * (this.talking ? this.mouth : g.name === "held" ? 3 : g.name === "dance" || g.name === "peace" || g.name === "wave" || g.name === "flip" ? 1 : 0);
    this.gl.render(this.scene, this.cam);
  }
}
