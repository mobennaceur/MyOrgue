#include "bank.h"
#include <new>
#define STB_VORBIS_NO_STDIO
#define STB_VORBIS_NO_PUSHDATA_API
#define STB_VORBIS_NO_COMMENTS
#if defined(__clang__)
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Weverything"
#elif defined(__GNUC__)
#pragma GCC diagnostic push
#pragma GCC diagnostic ignored "-Wall"
#pragma GCC diagnostic ignored "-Wextra"
#endif
#include "../third_party/stb_vorbis.c"
#undef L
#undef C
#undef R
#define TSF_IMPLEMENTATION
#define TSF_NO_STDIO
#include "../third_party/tsf.h"
#if defined(__clang__)
#pragma clang diagnostic pop
#elif defined(__GNUC__)
#pragma GCC diagnostic pop
#endif

namespace orgue {
// ---------- tables d'ondes à bande limitée ----------
static void ifft(float* re, float* im, int n) {
  for (int i = 1, j = 0; i < n; i++) {
    int b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j |= b;
    if (i < j) {
      float t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (int len = 2; len <= n; len <<= 1) {
    double a = 2 * M_PI / len;
    double wr = cos(a), wi = sin(a);
    for (int i = 0; i < n; i += len) {
      double cr = 1, ci = 0;
      for (int k = 0; k < len / 2; k++) {
        int u = i + k, v = u + len / 2;
        float xr = float(re[v] * cr - im[v] * ci), xi = float(re[v] * ci + im[v] * cr);
        re[v] = re[u] - xr;
        im[v] = im[u] - xi;
        re[u] += xr;
        im[u] += xi;
        double t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}
void buildWave(float out[WAVE_LV][WAVE_N + 1], const float* amp, const float* phase, int harmonics) {
  static thread_local float re[WAVE_N], im[WAVE_N];
  float norm = 0;
  for (int lv = 0; lv < WAVE_LV; lv++) {
    int top = (WAVE_N / 2) >> lv;
    if (top < 1) top = 1;
    memset(re, 0, sizeof re);
    memset(im, 0, sizeof im);
    for (int h = 1; h <= harmonics && h < top + (top == 1); h++) {
      float a = amp[h];
      if (a == 0) continue;
      float ph = phase ? phase[h] : 0;
      re[h] = a * sinf(ph);
      im[h] = -a * cosf(ph);
    }
    ifft(re, im, WAVE_N);
    if (lv == 0) {
      double e = 0;
      for (int i = 0; i < WAVE_N; i++) e += double(re[i]) * re[i];
      norm = e > 0 ? float(0.32 / sqrt(e / WAVE_N)) : 0;
    }
    for (int i = 0; i < WAVE_N; i++) out[lv][i] = re[i] * norm;
    out[lv][WAVE_N] = out[lv][0];
  }
}
static Waves* gWaves = nullptr;
const Waves& waves() {
  if (gWaves) return *gWaves;
  Waves* w = (Waves*)calloc(1, sizeof(Waves));
  static float a[WAVE_N / 2 + 1], ph[WAVE_N / 2 + 1];
  const int H = WAVE_N / 2 - 1;
  auto make = [&](int id, auto fa, auto fp) {
    for (int h = 1; h <= H; h++) {
      a[h] = fa(h);
      ph[h] = fp(h);
    }
    buildWave(w->t[id], a, ph, H);
  };
  auto zero = [](int) { return 0.f; };
  auto bell = [](float x, float c, float wd) {
    float t = (x - c) / wd;
    return expf(-0.5f * t * t);
  };
  make(W_SINE, [](int h) { return h == 1 ? 1.f : 0.f; }, zero);
  make(W_TRI, [](int h) { return h & 1 ? ((h >> 1) & 1 ? -1.f : 1.f) / float(h * h) : 0.f; }, zero);
  make(W_SAW, [](int h) { return 1.f / float(h); }, zero);
  make(W_SQUARE, [](int h) { return h & 1 ? 1.f / float(h) : 0.f; }, zero);
  make(W_PULSE, [](int h) { return sinf(PI * float(h) * 0.25f) / float(h); }, [](int) { return PI / 2; });
  make(W_THIN, [](int h) { return sinf(PI * float(h) * 0.1f) / float(h); }, [](int) { return PI / 2; });
  // anche libre d'accordéon : spectre riche, creux doux au-delà de la 12e harmonique
  make(
      W_REED,
      [&](int h) {
        float x = float(h);
        return powf(x, -0.82f) * (0.75f + 0.55f * bell(x, 4.f, 2.2f)) * (1.f / (1.f + powf(x / 17.f, 3.f)));
      },
      [](int h) { return float(h * h % 7) * 0.45f; });
  // jeux d'orgue à transistors des années 60 et 70 : onde carrée filtrée jeu par jeu
  make(W_COMBO_FLUTE, [](int h) { return h == 1 ? 1.f : (h == 2 ? 0.16f : (h & 1 ? 0.5f / float(h * h) : 0.03f / float(h))); }, zero);
  make(
      W_COMBO_REED,
      [&](int h) {
        float x = float(h);
        return (h & 1 ? 1.f : 0.32f) / powf(x, 0.72f) * (0.55f + 0.9f * bell(x, 5.f, 2.8f)) / (1.f + powf(x / 15.f, 4.f));
      },
      [](int h) { return h & 1 ? 0.f : 1.1f; });
  make(
      W_COMBO_STRING,
      [](int h) {
        float x = float(h);
        return powf(x, -0.62f) * (x < 3 ? 0.42f * x : 1.f) / (1.f + powf(x / 22.f, 3.f));
      },
      [](int h) { return float(h % 5) * 0.6f; });
  make(
      W_VOX,
      [&](int h) {
        float x = float(h);
        return (bell(x, 2.f, 1.4f) + 0.55f * bell(x, 6.f, 2.f) + 0.2f * bell(x, 12.f, 3.f) + 0.5f / x) / (1.f + powf(x / 16.f, 4.f));
      },
      [](int h) { return float(h * 3 % 11) * 0.5f; });
  make(
      W_WOOD,
      [](int h) {
        static const float B[] = {0, 1, .62f, .3f, .17f, .1f, .055f, .035f, .02f, .012f, .008f};
        return h <= 10 ? B[h] : 0.f;
      },
      zero);
  // chalumeau de cornemuse (mezoued, zokra) : anche simple dans un tuyau cylindrique et pavillon de corne
  make(
      W_ZOKRA,
      [&](int h) {
        float x = float(h);
        return (h & 1 ? 1.f : 0.42f) / powf(x, 0.55f) * (0.5f + 0.95f * bell(x, 6.f, 3.f) + 0.4f * bell(x, 12.f, 3.f)) /
               (1.f + powf(x / 19.f, 4.f));
      },
      [](int h) { return h & 1 ? 0.f : 0.9f; });
  gWaves = w;
  return *w;
}

void defaultParams(float* p) {
  memset(p, 0, sizeof(float) * PG_COUNT);
  p[PG_GAIN] = 1;
  p[PG_ATTACK] = 0.002f;
  p[PG_DECAY] = 1;
  p[PG_SUSTAIN] = 1;
  p[PG_RELEASE] = 0.15f;
  p[PG_CUTOFF] = 20000;
  p[PG_RESO] = 0.1f;
  p[PG_VEL] = 0.7f;
  p[PG_VIB_RATE] = 5.4f;
  p[PG_UNI] = 1;
  p[PG_POLES] = 2;
  p[PG_FSUSTAIN] = 1;
}
void Program::makeBars() {
  if (p[PG_W1] != W_BARS && p[PG_W2] != W_BARS && p[PG_W3] != W_BARS) return;
  // tirettes 16', 5 1/3', 8', 4', 2 2/3', 2', 1 3/5', 1 1/3', 1' ; la table couvre deux périodes du 8 pieds
  static const int H[9] = {1, 3, 2, 4, 6, 8, 10, 12, 16};
  float a[17] = {};
  for (int i = 0; i < 9; i++) a[H[i]] = powf(clampf(p[PG_BAR1 + i], 0, 8) / 8.f, 1.6f);  // chaque cran d'une tirette vaut environ 3 dB
  if (!bars) bars = (float(*)[WAVE_N + 1]) calloc(WAVE_LV * (WAVE_N + 1), sizeof(float));
  if (bars) buildWave(bars, a, nullptr, 16);
}
Program::~Program() {
  free(mem);
  free(mem2);
  free(bars);
  free(s);
}

// ---------- banque .obk ----------
static bool check(const uint8_t* d, int size, PackHead& h, size_t& at) {
  if (size < int(sizeof h)) return false;
  memcpy(&h, d, sizeof h);
  if (memcmp(h.magic, "OBK2", 4) || h.nz > 4096 || h.ns > 4096 || h.ch < 1 || h.ch > 2 || h.codec > 1) return false;
  at = sizeof h + h.nz * sizeof(Zone) + h.ns * sizeof(PackSample);
  if (size_t(size) < at + h.bytes) return false;
  const PackSample* s = (const PackSample*)(d + sizeof h + h.nz * sizeof(Zone));
  for (uint32_t i = 0; i < h.ns; i++)
    if (s[i].start + s[i].frames + 8 > h.frames || s[i].le > s[i].frames) return false;
  const Zone* z = (const Zone*)(d + sizeof h);
  for (uint32_t i = 0; i < h.nz; i++)
    if (z[i].sample < 0 || uint32_t(z[i].sample) >= h.ns) return false;
  return true;
}
/* Après décompression, la jonction de chaque boucle est refondue sur quelques millisecondes : le codec y laisse sinon un léger claquement.
 */
static void mendLoop(int16_t* d, const PackSample& s, int c) {
  if (s.le <= s.ls + 64) return;
  int span = int(s.le - s.ls), n = int(s.ls) < 256 ? int(s.ls) : 256;
  if (n > span / 2) n = span / 2;
  for (int k = 0; k < n; k++)
    for (int j = 0; j < c; j++) {
      float w = float(k + 1) / float(n);
      int a = (int(s.le) - n + k) * c + j, b = (int(s.ls) - n + k) * c + j;
      d[a] = int16_t(lrintf(float(d[a]) * (1 - w) + float(d[b]) * w));
    }
  for (int k = 0; k < 6; k++)
    for (int j = 0; j < c; j++) d[(int(s.le) + k) * c + j] = d[(int(s.ls) + k) * c + j];
}
int expandPack(const uint8_t* data, int size, uint8_t** out, int* outSize) {
  PackHead h;
  size_t at;
  *out = nullptr;
  if (!check(data, size, h, at)) return -1;
  size_t pcm = size_t(h.frames) * h.ch * 2, total = at + pcm + 64;
  uint8_t* o = (uint8_t*)calloc(1, total);
  if (!o) return -2;
  memcpy(o, data, at);
  int16_t* d = (int16_t*)(o + at);
  if (h.codec == 0)
    memcpy(d, data + at, h.bytes < pcm ? h.bytes : pcm);
  else {
    int err = 0;
    stb_vorbis* v = stb_vorbis_open_memory(data + at, int(h.bytes), &err, nullptr);
    if (!v) {
      free(o);
      return -3;
    }
    int got = 0;
    while (got < int(h.frames)) {
      int k = stb_vorbis_get_samples_short_interleaved(v, int(h.ch), d + size_t(got) * h.ch, (int(h.frames) - got) * int(h.ch));
      if (k <= 0) break;
      got += k;
    }
    stb_vorbis_close(v);
    if (got < int(h.frames) - 4096) {
      free(o);
      return -4;
    }
  }
  const PackSample* s = (const PackSample*)(o + sizeof h + h.nz * sizeof(Zone));
  for (uint32_t i = 0; i < h.ns; i++) mendLoop(d + size_t(s[i].start) * h.ch, s[i], int(h.ch));
  PackHead* q = (PackHead*)o;
  q->codec = 0;
  q->bytes = uint32_t(pcm);
  *out = o;
  *outSize = int(total);
  return 0;
}
Program* programAdopt(uint8_t* m, int size) {
  PackHead h;
  size_t at;
  if (!check(m, size, h, at) || h.codec) {
    free(m);
    return nullptr;
  }
  Program* g = new (std::nothrow) Program();
  if (!g) {
    free(m);
    return nullptr;
  }
  defaultParams(g->p);
  g->mem = m;
  g->z = (Zone*)(m + sizeof h);
  g->nz = int(h.nz);
  g->ns = int(h.ns);
  g->s = (Sample*)calloc(h.ns + 1, sizeof(Sample));
  if (!g->s) {
    delete g;
    return nullptr;
  }
  const PackSample* ps = (const PackSample*)(m + sizeof h + h.nz * sizeof(Zone));
  const int16_t* pcm = (const int16_t*)(m + at);
  for (uint32_t i = 0; i < h.ns; i++) {
    Sample& s = g->s[i];
    s.d = pcm + size_t(ps[i].start) * h.ch;
    s.n = ps[i].frames;
    s.rate = float(h.rate);
    s.ls = ps[i].ls;
    s.le = ps[i].le;
    s.ch = uint8_t(h.ch);
  }
  return g;
}
Program* programFromPack(const uint8_t* data, int size) {
  PackHead h;
  size_t at;
  if (!check(data, size, h, at)) return nullptr;
  uint8_t* m = nullptr;
  int n = size;
  if (h.codec) {
    if (expandPack(data, size, &m, &n)) return nullptr;
  } else {
    m = (uint8_t*)malloc(size_t(size) + 64);
    if (!m) return nullptr;
    memcpy(m, data, size_t(size));
  }
  return programAdopt(m, n);
}
}  // namespace orgue

// ---------- SoundFont de l'utilisateur ----------
using namespace orgue;
namespace orgue {
int programsFromSf2(const uint8_t* data, int size, Program** out, int max, char* names, int namesSize) {
  tsf* f = tsf_load_memory(data, size);
  if (!f) return -1;
  int n = tsf_get_presetcount(f), done = 0, np = 0;
  if (names && namesSize) names[0] = 0;
  for (int i = 0; i < n && done < max; i++) {
    tsf_preset& pr = f->presets[i];
    int k = pr.regionNum;
    if (k <= 0) continue;
    Program* g = new (std::nothrow) Program();
    if (!g) break;
    defaultParams(g->p);
    // les échantillons communs à plusieurs zones ne sont copiés qu'une fois
    struct Span {
      unsigned a, b;
      int id;
    };
    Span* sp = (Span*)calloc(size_t(k), sizeof(Span));
    int ns = 0;
    size_t frames = 0;
    Zone* z = (Zone*)calloc(size_t(k), sizeof(Zone));
    for (int r = 0; r < k; r++) {
      tsf_region& q = pr.regions[r];
      int id = -1;
      for (int s = 0; s < ns; s++)
        if (sp[s].a == q.offset && sp[s].b == q.end) id = s;
      if (id < 0) {
        id = ns;
        sp[ns++] = {q.offset, q.end, 0};
        frames += (q.end > q.offset ? q.end - q.offset : 0) + 16;
      }
      z[r].sample = id;
    }
    int16_t* pcm = (int16_t*)calloc(frames + 16, 2);
    g->s = (Sample*)calloc(size_t(ns), sizeof(Sample));
    g->ns = ns;
    size_t at = 0;
    if (!pcm || !g->s) {
      free(sp);
      free(z);
      free(pcm);
      delete g;
      break;
    }
    for (int s = 0; s < ns; s++) {
      unsigned len = sp[s].b > sp[s].a ? sp[s].b - sp[s].a : 0;
      for (unsigned j = 0; j < len; j++) pcm[at + j] = int16_t(lrintf(clampf(f->fontSamples[sp[s].a + j], -1, 1) * 32767.f));
      g->s[s].d = pcm + at;
      g->s[s].n = len;
      at += len + 16;
    }
    for (int r = 0; r < k; r++) {
      tsf_region& q = pr.regions[r];
      Zone& o = z[r];
      Sample& s = g->s[o.sample];
      s.rate = float(q.sample_rate);
      bool loop = q.loop_mode != TSF_LOOPMODE_NONE && q.loop_end > q.loop_start + 8;
      if (loop) {
        s.ls = q.loop_start - q.offset;
        s.le = q.loop_end - q.offset + 1;
        if (s.le > s.n) s.le = s.n;
      }
      o.klo = q.lokey;
      o.khi = q.hikey;
      o.vlo = q.lovel;
      o.vhi = q.hivel;
      o.rrN = 1;
      o.loop = loop ? (q.loop_mode == TSF_LOOPMODE_SUSTAIN ? 2 : 1) : 0;
      o.excl = uint8_t(q.group & 255);
      o.root = float(q.pitch_keycenter) - float(q.transpose) - float(q.tune) / 100.f;
      o.gain = powf(10.f, -q.attenuation * 0.05f);
      o.pan = clampf(q.pan * 2.f, -1, 1);
      o.atk = q.ampenv.attack;
      o.hold = q.ampenv.hold;
      o.dec = q.ampenv.decay * 0.6f;
      o.sus = q.ampenv.sustain;
      o.rel = q.ampenv.release * 0.6f;
      if (o.rel < 0.01f) o.rel = 0.01f;
      o.fc = q.initialFilterFc < 13490 ? 8.176f * powf(2.f, float(q.initialFilterFc) / 1200.f) : 0.f;
    }
    g->z = z;
    g->nz = k;
    g->mem = z;
    g->mem2 = pcm;
    free(sp);
    out[done++] = g;
    if (names) {
      int L = int(strnlen(pr.presetName, 20));
      if (np + L + 2 < namesSize) {
        memcpy(names + np, pr.presetName, size_t(L));
        np += L;
        names[np++] = '\n';
        names[np] = 0;
      }
    }
  }
  tsf_close(f);
  return done;
}
}  // namespace orgue
