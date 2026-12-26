// Briques de traitement du signal : filtres, réverbération, chorus, écho, cabine tournante, limiteur.
#pragma once
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstring>
namespace orgue {
constexpr int BLK = 32;  // tout le moteur avance par blocs de 32 images (0,7 ms)
constexpr float PI = 3.14159265358979f;
inline float clampf(float x, float a, float b) { return x < a ? a : (x > b ? b : x); }
inline float dbToLin(float d) { return powf(10.f, d * 0.05f); }
inline float ratio(float semis) { return powf(2.f, semis * (1.f / 12.f)); }
inline int modi(int a, int n) {
  a %= n;
  return a < 0 ? a + n : a;
}
inline int divi(int a, int n) { return (a - modi(a, n)) / n; }
struct Rng {
  uint32_t s = 0x9E3779B9u;
  uint32_t u() {
    s ^= s << 13;
    s ^= s >> 17;
    s ^= s << 5;
    return s;
  }
  float f() { return float(u() >> 8) * (1.f / 16777216.f); }
  float b() { return f() * 2.f - 1.f; }
};

// ---------- égaliseur (formules RBJ) ----------
struct Biquad {
  float b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, z1[2] = {0, 0}, z2[2] = {0, 0};
  bool on = false;
  void set(double B0, double B1, double B2, double A0, double A1, double A2) {
    b0 = float(B0 / A0);
    b1 = float(B1 / A0);
    b2 = float(B2 / A0);
    a1 = float(A1 / A0);
    a2 = float(A2 / A0);
  }
  void peak(float fs, float f, float q, float db) {
    on = fabsf(db) > 0.05f;
    double A = pow(10, db / 40), w = 2 * M_PI * f / fs, al = sin(w) / (2 * q), c = cos(w);
    set(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A);
  }
  void shelf(float fs, float f, float db, bool high) {
    on = fabsf(db) > 0.05f;
    double A = pow(10, db / 40), w = 2 * M_PI * f / fs, c = cos(w), al = sin(w) / 2 * sqrt((A + 1 / A) * (1 / 0.9 - 1) + 2),
           s = 2 * sqrt(A) * al, k = high ? -1 : 1;
    set(A * ((A + 1) - k * (A - 1) * c + s), k * 2 * A * ((A - 1) - k * (A + 1) * c), A * ((A + 1) - k * (A - 1) * c - s),
        (A + 1) + k * (A - 1) * c + s, k * -2 * ((A - 1) + k * (A + 1) * c), (A + 1) + k * (A - 1) * c - s);
  }
  void lowpass(float fs, float f, float q) {
    on = true;
    double w = 2 * M_PI * f / fs, al = sin(w) / (2 * q), c = cos(w);
    set((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al);
  }
  void highpass(float fs, float f, float q) {
    on = true;
    double w = 2 * M_PI * f / fs, al = sin(w) / (2 * q), c = cos(w);
    set((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
  }
  void run(float* x, int n, int ch) {
    float s1 = z1[ch], s2 = z2[ch];
    for (int i = 0; i < n; i++) {
      float in = x[i], y = b0 * in + s1;
      s1 = b1 * in - a1 * y + s2;
      s2 = b2 * in - a2 * y;
      x[i] = y;
    }
    z1[ch] = fabsf(s1) < 1e-15f ? 0 : s1;
    z2[ch] = fabsf(s2) < 1e-15f ? 0 : s2;
  }
};

// ---------- ligne à retard ----------
struct Line {
  float* d = nullptr;
  int n = 0, w = 0;
  void init(int len) {
    free(d);
    int k = 1;
    while (k < len + 4) k <<= 1;
    n = k;
    d = (float*)calloc(size_t(k), sizeof(float));
    w = 0;
  }
  ~Line() { free(d); }
  void clear() {
    if (d) memset(d, 0, sizeof(float) * size_t(n));
  }
  inline void push(float x) {
    d[w] = x;
    w = (w + 1) & (n - 1);
  }
  inline float at(int k) const { return d[(w - 1 - k) & (n - 1)]; }
  inline float tap(float k) const {
    int i = int(k);
    float f = k - float(i);
    float a = at(i), b = at(i + 1);
    return a + (b - a) * f;
  }
};

// ---------- réverbération : huit lignes croisées, diffusion en entrée, amortissement des aigus ----------
struct Reverb {
  Line pre, ap[2][3], ln[8];
  int apLen[2][3];
  float len[8], g[8], lp[8], hp[2] = {0, 0}, damp = 0.4f, ph = 0;
  float fs = 48000;
  int preLen = 0;
  float width = 1;
  void init(float sr) {
    fs = sr;
    pre.init(int(0.12f * sr));
    static const int A[2][3] = {{151, 337, 523}, {163, 353, 547}};
    for (int c = 0; c < 2; c++)
      for (int i = 0; i < 3; i++) {
        apLen[c][i] = int(float(A[c][i]) * sr / 48000.f);
        ap[c][i].init(apLen[c][i] + 8);
      }
    for (auto& l : ln) l.init(int(0.115f * sr) + 64);
    memset(lp, 0, sizeof lp);
    type(2, 2.2f, 0.45f);
  }
  // type : 0 chambre, 1 salon, 2 salle de concert, 3 plaque, 4 grand espace
  void type(int t, float t60, float tone) {
    static const float SIZE[5] = {0.42f, 0.62f, 1.f, 0.72f, 1.32f}, PRE[5] = {0.002f, 0.008f, 0.021f, 0.f, 0.034f};
    static const int L[8] = {1433, 1601, 1867, 2053, 2251, 2399, 2617, 2797};
    t = t < 0 ? 0 : (t > 4 ? 4 : t);
    preLen = int(PRE[t] * fs);
    for (int i = 0; i < 8; i++) {
      len[i] = float(L[i]) * SIZE[t] * fs / 48000.f;
      g[i] = powf(10.f, -3.f * len[i] / (clampf(t60, 0.2f, 12.f) * fs));
    }
    damp = clampf(1.f - tone, 0.05f, 0.85f);
    if (t == 3) damp *= 0.55f;
  }
  void run(const float* inL, const float* inR, float* outL, float* outR, int n) {
    for (int i = 0; i < n; i++) {
      pre.push((inL[i] + inR[i]) * 0.5f);
      float x[2] = {pre.at(preLen) * 0.8f + inL[i] * 0.2f, pre.at(preLen) * 0.8f + inR[i] * 0.2f};
      for (int c = 0; c < 2; c++) {
        hp[c] += 0.012f * (x[c] - hp[c]);
        x[c] -= hp[c];
        for (int k = 0; k < 3; k++) {
          Line& a = ap[c][k];
          float v = a.at(apLen[c][k] - 1), y = v - 0.62f * x[c];
          a.push(x[c] + 0.62f * y);
          x[c] = y;
        }
      }
      ph += 0.62f / fs;
      if (ph > 1) ph -= 1;
      float m = ph < 0.5f ? 4 * ph - 1 : 3 - 4 * ph;  // légère ondulation : évite le timbre métallique
      float y[8], sum = 0;
      for (int k = 0; k < 8; k++) {
        float t = len[k] + ((k & 3) == 0 ? m * 7.f : (k & 3) == 2 ? -m * 6.f : 0.f);
        float v = ln[k].tap(t);
        lp[k] += (1.f - damp) * (v - lp[k]);
        y[k] = lp[k] * g[k];
        sum += y[k];
      }
      sum *= 0.25f;
      for (int k = 0; k < 8; k++) ln[k].push(y[k] - sum + x[k & 1] * ((k & 2) ? -0.5f : 0.5f) + 1e-18f);
      outL[i] += (y[0] - y[2] + y[4] - y[6] + 0.35f * (y[1] - y[5])) * 0.62f;
      outR[i] += (y[1] - y[3] + y[5] - y[7] + 0.35f * (y[2] - y[6])) * 0.62f;
    }
  }
};

// ---------- chorus à trois voix ----------
struct Chorus {
  Line l, r;
  float fs = 48000, ph = 0, rate = 0.55f, depth = 0.5f;
  void init(float sr) {
    fs = sr;
    l.init(int(0.04f * sr));
    r.init(int(0.04f * sr));
  }
  void run(const float* inL, const float* inR, float* outL, float* outR, int n) {
    float base = 0.0085f * fs, d = depth * 0.0042f * fs;
    for (int i = 0; i < n; i++) {
      l.push(inL[i]);
      r.push(inR[i]);
      ph += rate / fs;
      if (ph >= 1) ph -= 1;
      auto tri = [&](float o) {
        float p = ph + o;
        p -= floorf(p);
        float t = p < 0.5f ? 4 * p - 1 : 3 - 4 * p;
        return t * (1.5f - 0.5f * t * t);
      };
      float a = l.tap(base + d * tri(0)), b = r.tap(base * 1.13f + d * tri(0.33f)),
            c = (l.tap(base * 1.31f + d * tri(0.66f)) + r.tap(base * 1.27f - d * tri(0.66f))) * 0.5f;
      outL[i] += a * 0.75f + c * 0.45f;
      outR[i] += b * 0.75f + c * 0.45f;
    }
  }
};

// ---------- écho croisé, calé sur le tempo ----------
struct Echo {
  Line l, r;
  float fs = 48000, time = 0.3f, cur = 0, fb = 0.35f, lp[2] = {0, 0}, hp[2] = {0, 0};
  void init(float sr) {
    fs = sr;
    l.init(int(2.2f * sr));
    r.init(int(2.2f * sr));
    cur = time * sr;
  }
  void run(const float* inL, const float* inR, float* outL, float* outR, int n) {
    float goal = clampf(time, 0.02f, 2.1f) * fs;
    for (int i = 0; i < n; i++) {
      cur += (goal - cur) * 0.0006f;
      float a = l.tap(cur), b = r.tap(cur);
      lp[0] += 0.38f * (a - lp[0]);
      lp[1] += 0.38f * (b - lp[1]);
      hp[0] += 0.02f * (lp[0] - hp[0]);
      hp[1] += 0.02f * (lp[1] - hp[1]);
      float fa = lp[0] - hp[0], fbk = lp[1] - hp[1];
      l.push((inL[i] + inR[i]) * 0.5f + fbk * fb);
      r.push(fa * (fb > 0.02f ? 0.92f : 0.9f));
      outL[i] += fa;
      outR[i] += fbk;
    }
  }
};

// ---------- cabine tournante : trompe et tambour ----------
struct Rotary {
  Line h;
  float fs = 48000, sh = 0.8f, sd = 0.7f, ph = 0, pd = 0.3f, x1[2] = {0, 0};
  bool fast = false;
  bool used = false;
  void init(float sr) {
    fs = sr;
    h.init(int(0.02f * sr));
  }
  void run(float* L, float* R, int n) {
    float th = fast ? 6.7f : 0.82f, td = fast ? 5.7f : 0.7f;
    sh += (th - sh) * (fast ? 0.0012f : 0.0008f);
    sd += (td - sd) * 0.0003f;
    ph += sh * float(n) / fs;
    pd += sd * float(n) / fs;
    ph -= floorf(ph);
    pd -= floorf(pd);
    float k = 1.f - expf(-2 * PI * 780.f / fs), dph = sh / fs * 2 * PI, a = ph * 2 * PI, base = 0.0032f * fs, dep = 0.00042f * fs,
          ds = sinf(pd * 2 * PI), dc = cosf(pd * 2 * PI);
    float s = sinf(a), c = cosf(a), rs = sinf(dph), rc = cosf(dph);
    for (int i = 0; i < n; i++) {
      float m = (L[i] + R[i]) * 0.5f;
      x1[0] += k * (m - x1[0]);
      x1[1] += k * (x1[0] - x1[1]);
      float low = x1[1], hi = m - low;
      h.push(hi);
      float hl = h.tap(base + dep * s) * (0.72f + 0.28f * c), hr = h.tap(base - dep * s) * (0.72f - 0.28f * c);
      L[i] = hl * 1.15f + low * (0.86f + 0.14f * ds);
      R[i] = hr * 1.15f + low * (0.86f + 0.14f * dc);
      float t = s * rc + c * rs;
      c = c * rc - s * rs;
      s = t;
    }
  }
};

// ---------- limiteur à anticipation de 1,5 ms ----------
struct Limiter {
  static constexpr int LA = 64;
  float bl[LA] = {}, br[LA] = {}, pk[LA] = {};
  int w = 0;
  float g = 1, red = 0;
  float rel = 0.0005f;
  float ceil = 0.94f;
  void init(float sr) { rel = 1.f - expf(-1.f / (0.12f * sr)); }
  void run(float* L, float* R, int n) {
    float mn = 1;
    for (int i = 0; i < n; i++) {
      float a = fabsf(L[i]), b = fabsf(R[i]);
      float p = a > b ? a : b;
      bl[w] = L[i];
      br[w] = R[i];
      pk[w] = p;
      w = (w + 1) % LA;
      float m = 0;
      for (float v : pk) m = v > m ? v : m;
      float goal = m > ceil ? ceil / m : 1.f;
      if (goal < g)
        g += (goal - g) * 0.09f;
      else
        g += (goal - g) * rel;
      float y = bl[w] * g, z = br[w] * g;
      L[i] = y > 0.99f ? 0.99f : (y < -0.99f ? -0.99f : y);
      R[i] = z > 0.99f ? 0.99f : (z < -0.99f ? -0.99f : z);
      if (g < mn) mn = g;
    }
    red = mn;
  }
};
}  // namespace orgue
