const sigmoid = (z) => 1 / (1 + Math.exp(-z));
class Neuron {
  constructor() {
    this.w1 = 0;
    this.w2 = 0;
    this.b = 0;
  }
  predict(p) {
    return sigmoid(this.w1 * p.x + this.w2 * p.y + this.b);
  }
  accuracy(pts) {
    return pts.filter((p) => this.predict(p) > 0.5 === (p.label === 1)).length / pts.length;
  }
  loss(pts) {
    return (
      pts.reduce((s, p) => {
        const q = Math.min(Math.max(this.predict(p), 1e-6), 1 - 1e-6);
        return s - (p.label ? Math.log(q) : Math.log(1 - q));
      }, 0) / pts.length
    );
  }
  step(pts, rate) {
    let g1 = 0,
      g2 = 0,
      gb = 0;
    for (const p of pts) {
      const e = this.predict(p) - p.label;
      g1 += e * p.x;
      g2 += e * p.y;
      gb += e;
    }
    this.w1 -= (rate * g1) / pts.length;
    this.w2 -= (rate * g2) / pts.length;
    this.b -= (rate * gb) / pts.length;
  }
}

// Seeded, so every visitor gets the same photos and starting weights.
function randomizer(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185 * r());

// Predicts the next character from the previous five.
class TextModel {
  constructor(text, { context = 5, embed = 12, hidden = 96, seed = 1 } = {}) {
    this.text = text.replace(/\s+/g, " ").trim();
    this.chars = [...new Set(this.text)].sort();
    this.id = Object.fromEntries(this.chars.map((c, i) => [c, i]));
    this.V = this.chars.length;
    this.C = context;
    this.D = embed;
    this.H = hidden;
    this.r = randomizer(seed);
    this.steps = 0;
    this.loss = Math.log(this.V);
    const make = (n, s) => Float32Array.from({ length: n }, () => gauss(this.r) * s);
    this.E = make(this.V * embed, 0.3);
    this.W1 = make(context * embed * hidden, 1 / Math.sqrt(context * embed));
    this.b1 = new Float32Array(hidden);
    this.W2 = make(hidden * this.V, 0.05);
    this.b2 = new Float32Array(this.V);
    this.data = Array.from(this.text, (c) => this.id[c]);
    this.par = [this.E, this.W1, this.b1, this.W2, this.b2];
    this.g = this.par.map((p) => new Float32Array(p.length));
    this.m = this.par.map((p) => new Float32Array(p.length));
    this.v = this.par.map((p) => new Float32Array(p.length));
  }
  forward(ctx) {
    const { C, D, H, V } = this,
      x = new Float32Array(C * D),
      h = new Float32Array(H),
      o = new Float32Array(V);
    for (let c = 0; c < C; c++) for (let d = 0; d < D; d++) x[c * D + d] = this.E[ctx[c] * D + d];
    for (let j = 0; j < H; j++) {
      let s = this.b1[j];
      for (let i = 0; i < C * D; i++) s += x[i] * this.W1[i * H + j];
      h[j] = Math.tanh(s);
    }
    for (let k = 0; k < V; k++) {
      let s = this.b2[k];
      for (let j = 0; j < H; j++) s += h[j] * this.W2[j * V + k];
      o[k] = s;
    }
    return { x, h, o };
  }
  probs(o, temp = 1) {
    let m = -Infinity;
    for (const v of o) m = Math.max(m, v);
    const p = Float32Array.from(o, (v) => Math.exp((v - m) / temp));
    const s = p.reduce((a, b) => a + b, 0);
    return p.map((v) => v / s);
  }
  train(n, batch = 24, rate = 0.004) {
    const { C, D, H, V } = this,
      [gE, gW1, gb1, gW2, gb2] = this.g,
      N = this.data.length - C;
    for (let s = 0; s < n; s++) {
      this.g.forEach((a) => a.fill(0));
      let L = 0;
      for (let b = 0; b < batch; b++) {
        const at = Math.floor(this.r() * N),
          ctx = this.data.slice(at, at + C),
          y = this.data[at + C],
          { x, h, o } = this.forward(ctx),
          p = this.probs(o);
        L -= Math.log(p[y] + 1e-9);
        p[y] -= 1;
        const dh = new Float32Array(H);
        for (let k = 0; k < V; k++) {
          gb2[k] += p[k];
          for (let j = 0; j < H; j++) {
            gW2[j * V + k] += h[j] * p[k];
            dh[j] += this.W2[j * V + k] * p[k];
          }
        }
        for (let j = 0; j < H; j++) {
          dh[j] *= 1 - h[j] * h[j];
          gb1[j] += dh[j];
        }
        for (let i = 0; i < C * D; i++) {
          let e = 0;
          for (let j = 0; j < H; j++) {
            gW1[i * H + j] += x[i] * dh[j];
            e += this.W1[i * H + j] * dh[j];
          }
          gE[ctx[Math.floor(i / D)] * D + (i % D)] += e;
        }
      }
      this.steps++;
      const t = this.steps; // Adam
      this.par.forEach((P, q) => {
        const g = this.g[q],
          m = this.m[q],
          v = this.v[q];
        for (let i = 0; i < P.length; i++) {
          const d = g[i] / batch;
          m[i] = 0.9 * m[i] + 0.1 * d;
          v[i] = 0.999 * v[i] + 0.001 * d * d;
          P[i] -= (rate * (m[i] / (1 - 0.9 ** t))) / (Math.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8);
        }
      });
      this.loss = this.loss * 0.97 + (L / batch) * 0.03;
    }
  }
  write(length, temp = 0.8) {
    const at = Math.floor(Math.random() * (this.data.length - this.C));
    let ctx = this.data.slice(at, at + this.C),
      out = "";
    for (let i = 0; i < length; i++) {
      const p = this.probs(this.forward(ctx).o, Math.max(temp, 0.05));
      let u = Math.random(),
        k = 0;
      while (k < p.length - 1 && (u -= p[k]) > 0) k++;
      out += this.chars[k];
      ctx = [...ctx.slice(1), k];
    }
    return out;
  }
}

const S = 14;
function picture(kind, night, r) {
  // kind: 0 cup, 1 bottle
  const a = new Float32Array(S * S),
    cx = 7 + (r() - 0.5) * 3,
    size = 3.1 + r() * 1.1,
    top = kind ? 1.4 + r() : 4 + r() * 1.2,
    bottom = 12.4 - r();
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = Math.abs(x + 0.5 - cx),
        inY = y + 0.5 > top && y + 0.5 < bottom,
        neck = kind && y + 0.5 < top + 4;
      let on = inY && dx < (neck ? size * 0.38 : kind ? size * 0.8 : size);
      if (!kind) {
        const hx = x + 0.5 - cx - size,
          hy = y + 0.5 - (top + bottom) / 2,
          d = Math.hypot(hx, hy);
        if (hx > 0 && d < 2.6 && d > 1.3) on = true;
      }
      const v = on ? 0.15 : 0.85;
      a[y * S + x] = Math.min(1, Math.max(0, (night ? 1 - v : v) + gauss(r) * 0.13));
    }
  return a;
}
class ImageModel {
  constructor(hidden = 14, seed = 3) {
    const r = randomizer(seed);
    this.H = hidden;
    this.W = Float32Array.from({ length: S * S * hidden }, () => gauss(r) * 0.08);
    this.b = new Float32Array(hidden);
    this.u = Float32Array.from({ length: hidden }, () => gauss(r) * 0.3);
    this.c = 0;
    this.r = r;
  }
  run(x) {
    const h = new Float32Array(this.H);
    let o = this.c;
    for (let j = 0; j < this.H; j++) {
      let s = this.b[j];
      for (let i = 0; i < x.length; i++) s += (x[i] - 0.5) * this.W[i * this.H + j];
      h[j] = Math.tanh(s);
      o += h[j] * this.u[j];
    }
    return { h, p: sigmoid(o) };
  }
  train(set, epochs = 30, rate = 0.04) {
    for (let e = 0; e < epochs; e++)
      for (let n = 0; n < set.length; n++) {
        const { x, label } = set[Math.floor(this.r() * set.length)],
          { h, p } = this.run(x),
          d = p - label;
        this.c -= rate * d;
        for (let j = 0; j < this.H; j++) {
          const g = d * this.u[j] * (1 - h[j] * h[j]);
          this.u[j] -= rate * d * h[j];
          this.b[j] -= rate * g;
          for (let i = 0; i < x.length; i++) this.W[i * this.H + j] -= rate * g * (x[i] - 0.5);
        }
      }
  }
  accuracy(set) {
    return set.filter((s) => this.run(s.x).p > 0.5 === (s.label === 1)).length / set.length;
  }
}
function pictures(n, night, seed) {
  const r = randomizer(seed);
  return Array.from({ length: n }, (_, i) => ({ x: picture(i % 2, night, r), label: i % 2, night }));
}
if (typeof module !== "undefined") module.exports = { Neuron, TextModel, ImageModel, pictures, randomizer };
