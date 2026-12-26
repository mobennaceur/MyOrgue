#include "voice.h"
namespace orgue {
static inline float hermite(float a, float b, float c, float d, float t) {
  float k = (c - a) * 0.5f, v = b - c, w = k + v, x = w + v + (d - b) * 0.5f, y = w + x;
  return ((x * t - y) * t + k) * t + b;
}

void Voice::start(Program* prog, const Zone* zone, int pt, int k, float semis, float velocity, uint32_t ident, uint32_t now, Rng& rng) {
  *this = Voice();
  g = prog;
  z = zone;
  s = zone ? &prog->s[zone->sample] : nullptr;
  st = ON;
  part = uint8_t(pt);
  key = k;
  pitch = goal = semis;
  vel = clampf(velocity, 0.01f, 1.f);
  id = ident;
  age = now;
  const float* q = prog->p;
  velGain = (1 - q[PG_VEL]) + q[PG_VEL] * powf(vel, 1.7f);
  scoop = q[PG_SCOOP];
  perc = q[PG_PERC];
  click = q[PG_CLICK];
  vibPh = rng.f() * 0.1f;
  if (zone) pan = zone->pan;
  for (int u = 0; u < 7; u++)
    for (int o = 0; o < 3; o++) ph[o][u] = (q[PG_UNI] > 1.5f || o) ? rng.f() : 0.f;
}

bool Voice::render(const Part& p, float fs, float* L, float* R, Rng& rng) {
  if (delay > 0) {
    delay--;
    if (st == ON) return true;
    if (st != RELEASED) {
      st = FREE;
      return false;
    }
    delay = 0;
  }
  const float* q = g->p;
  const float dt = float(BLK) / fs;
  // ----- enveloppe d'amplitude -----
  float e0 = env, atk = q[PG_ATTACK], dec = q[PG_DECAY], sus = q[PG_SUSTAIN], rel = q[PG_RELEASE], hld = 0;
  if (z && z->atk >= 0) atk = z->atk;
  if (z && z->dec >= 0) dec = z->dec;
  if (z && z->sus >= 0) sus = z->sus;
  if (z && z->rel >= 0) rel = z->rel;
  if (z && z->hold > 0) hld = z->hold;
  atk *= powf(2.f, p.v[PT_ATTACK] * 5.f);
  if (p.v[PT_ATTACK] > 0) atk += p.v[PT_ATTACK] * 0.25f;
  rel *= powf(2.f, p.v[PT_RELEASE] * 4.f);
  if (st == KILLED) {
    env -= dt / 0.004f;
    if (env <= 0) {
      st = FREE;
      return false;
    }
  } else if (st == RELEASED) {
    env *= powf(10.f, -3.f * dt / (rel < 0.004f ? 0.004f : rel));
    if (env < 2e-4f) {
      st = FREE;
      return false;
    }
  } else if (stage == 0) {
    if (atk <= dt)
      env = 1;
    else
      env += dt / atk;
    if (env >= 1) {
      env = 1;
      stage = 1;
      hold = hld;
    }
    if (atk <= dt) e0 = 1;
  } else if (stage == 1) {
    if (hold > 0)
      hold -= dt;
    else
      stage = 2;
  } else if (dec > 0) {
    env = sus + (env - sus) * powf(10.f, -3.f * dt / dec);
    if (sus < 1e-3f && env < 3e-4f) {
      st = FREE;
      return false;
    }
  }
  // ----- hauteur : portamento, vibrato différé, attaque en glissé, molette -----
  if (pitch != goal) {
    pitch += (goal - pitch) * glide;
    if (fabsf(goal - pitch) < 0.002f) pitch = goal;
  }
  vibT += dt;
  vibPh += q[PG_VIB_RATE] * dt * (1.f + 0.06f * rng.b());
  if (vibPh > 1) vibPh -= 1;
  float fade = clampf((vibT - q[PG_VIB_DELAY]) / (q[PG_VIB_FADE] + 0.02f), 0, 1),
        depth = q[PG_VIB_DEPTH] * p.v[PT_VIB] * fade + p.mod * 45.f, vib = depth > 0.01f ? sinf(vibPh * 2 * PI) * depth * 0.01f : 0.f;
  if (scoop != 0) {
    scoop *= powf(10.f, -1.3f * dt / (q[PG_SCOOP_T] + 0.005f));
    if (fabsf(scoop) < 0.01f) scoop = 0;
  }
  float semis = pitch + p.bend + vib + scoop + p.v[PT_DETUNE] * 0.01f, hz = 440.f * ratio(semis - 69.f);
  alignas(16) float a[BLK], b[BLK];
  bool stereo = false;
  if (s) {
    // ----- lecture d'échantillon -----
    double inc = double(s->rate) / fs * double(ratio(semis - z->root));
    const int16_t* d = s->d;
    const int n = int(s->n);
    bool loop = z->loop && s->le > s->ls + 4 && !(z->loop == 2 && st == RELEASED);
    double le = s->le, span = double(s->le) - s->ls;
    stereo = s->ch == 2;
    for (int i = 0; i < BLK; i++) {
      int k = int(pos);
      float t = float(pos - k);
      if (!loop && k >= n) {
        for (; i < BLK; i++) {
          a[i] = 0;
          b[i] = 0;
        }
        st = FREE;
        break;
      }
      if (stereo) {
        int m = k > 0 ? k - 1 : 0;
        a[i] = hermite(d[m * 2], d[k * 2], d[k * 2 + 2], d[k * 2 + 4], t) * (1 / 32768.f);
        b[i] = hermite(d[m * 2 + 1], d[k * 2 + 1], d[k * 2 + 3], d[k * 2 + 5], t) * (1 / 32768.f);
      } else
        a[i] = hermite(d[k > 0 ? k - 1 : 0], d[k], d[k + 1], d[k + 2], t) * (1 / 32768.f);
      pos += inc;
      if (loop && pos >= le) pos -= span;
    }
  } else {
    // ----- oscillateurs -----
    const Waves& W = waves();
    int uni = int(clampf(q[PG_UNI], 1, 7));
    stereo = uni > 1;
    memset(a, 0, sizeof a);
    memset(b, 0, sizeof b);
    float fmDepth = 0;
    if (q[PG_FM] > 0) {
      fm *= powf(10.f, -3.f * dt / (q[PG_FM_DECAY] + 0.02f));
      fmDepth = q[PG_FM] * (0.25f + 0.75f * fm) * (0.35f + 0.65f * vel) * 0.16f;
    }
    for (int u = 0; u < uni; u++) {
      float sp = uni > 1 ? (float(u) / float(uni - 1) * 2 - 1) : 0.f, det = sp * q[PG_UNI_DET] * 0.01f, pn = sp * q[PG_UNI_WIDTH],
            gL = (uni > 1 ? sqrtf(0.5f * (1 - pn)) * 1.414f : 1.f) / sqrtf(float(uni)),
            gR = sqrtf(0.5f * (1 + pn)) * 1.414f / sqrtf(float(uni));
      for (int o = 0; o < 3; o++) {
        static const int WI[3] = {PG_W1, PG_W2, PG_W3}, SI[3] = {PG_S1, PG_S2, PG_S3}, LI[3] = {PG_L1, PG_L2, PG_L3};
        int w = int(q[WI[o]]);
        float lv = q[LI[o]];
        if (w <= 0 || w >= W_COUNT) continue;
        bool modu = o == 1 && fmDepth > 0;
        if (lv <= 0 && !modu) continue;
        if (modu) continue;
        bool bars = w == W_BARS;
        if (bars && !g->bars) continue;
        float f = hz * ratio(q[SI[o]] + det + (o ? q[o == 1 ? PG_D2 : PG_D3] * 0.01f : 0.f)) * (bars ? 0.5f : 1.f), inc = f / fs;
        if (inc > 0.45f) continue;
        int level = 0;
        float lim = 0.46f * fs / f;
        while (level < WAVE_LV - 1 && float((WAVE_N / 2) >> level) > lim) level++;
        const float* T = bars ? g->bars[level] : W.t[w][level];
        float phs = ph[o][u], gl2 = lv * gL, gr2 = lv * gR;
        if (o == 0 && fmDepth > 0) {
          float mi = hz * ratio(q[PG_S2]) / fs, mp = ph[1][u];
          const float* S = W.t[W_SINE][0];
          for (int i = 0; i < BLK; i++) {
            float mx = mp * WAVE_N;
            int mk = int(mx);
            float mv = (S[mk] + (S[mk + 1] - S[mk]) * (mx - float(mk))) * fmDepth * 2.2f, pp = phs + mv;
            pp -= floorf(pp);
            float x = pp * WAVE_N;
            int k = int(x);
            if (k >= WAVE_N) k = WAVE_N - 1;
            float y = T[k] + (T[k + 1] - T[k]) * (x - float(k));
            a[i] += y * gl2;
            if (stereo) b[i] += y * gr2;
            phs += inc;
            if (phs >= 1) phs -= 1;
            mp += mi;
            if (mp >= 1) mp -= floorf(mp);
          }
          ph[1][u] = mp;
        } else
          for (int i = 0; i < BLK; i++) {
            float x = phs * WAVE_N;
            int k = int(x);
            float y = T[k] + (T[k + 1] - T[k]) * (x - float(k));
            a[i] += y * gl2;
            if (stereo) b[i] += y * gr2;
            phs += inc;
            if (phs >= 1) phs -= 1;
          }
        ph[o][u] = phs;
      }
    }
    if (perc > 1e-4f) {  // percussion d'orgue : une harmonique qui s'éteint
      float inc = hz * q[PG_PERC_H] / fs, k = powf(10.f, -3.f / (q[PG_PERC_T] * fs + 1));
      const float* S = waves().t[W_SINE][0];
      if (inc < 0.45f)
        for (int i = 0; i < BLK; i++) {
          float y = S[int(percPh * WAVE_N)] * perc;
          a[i] += y;
          if (stereo) b[i] += y;
          percPh += inc;
          if (percPh >= 1) percPh -= 1;
          perc *= k;
        }
    }
    if (click > 1e-4f) {
      float k = powf(10.f, -3.f / (0.011f * fs));
      for (int i = 0; i < BLK; i++) {
        nz[0] += 0.55f * (rng.b() - nz[0]);
        float y = nz[0] * click;
        a[i] += y;
        if (stereo) b[i] += y;
        click *= k;
      }
    }
    if (q[PG_NOISE] > 0) {
      float fc = clampf(q[PG_NOISE_F] * hz, 60, fs * 0.42f), gg = tanf(PI * fc / fs), kk = 0.7f, a1 = 1 / (1 + gg * (gg + kk)),
            a2 = gg * a1;
      for (int i = 0; i < BLK; i++) {
        float x = rng.b() - nz[1], v1 = a1 * nf + a2 * x, v2 = nz[1] + gg * v1;
        nf = 2 * v1 - nf;
        nz[1] = 2 * v2 - nz[1];
        float y = v1 * q[PG_NOISE];
        a[i] += y;
        if (stereo) b[i] += y;
      }
    }
  }
  if (q[PG_TREM_D] > 0) {
    tremPh += q[PG_TREM_R] * dt;
    if (tremPh > 1) tremPh -= 1;
    float m = 1 - q[PG_TREM_D] * (0.5f + 0.5f * sinf(tremPh * 2 * PI));
    for (int i = 0; i < BLK; i++) {
      a[i] *= m;
      b[i] *= m;
    }
  }
  // ----- filtre passe-bas à variable d'état -----
  float fc = q[PG_CUTOFF];
  if (z && z->fc > 0 && z->fc < fc) fc = z->fc;
  if (fc < 19000 || p.v[PT_CUTOFF] < 0 || q[PG_VEL_CUT] > 0) {
    if (fstage == 0) {
      float at = q[PG_FATTACK];
      if (at <= dt)
        fenv = 1;
      else
        fenv += dt / at;
      if (fenv >= 1) {
        fenv = 1;
        fstage = 1;
      }
    } else
      fenv = q[PG_FSUSTAIN] + (fenv - q[PG_FSUSTAIN]) * powf(10.f, -3.f * dt / (q[PG_FDECAY] + 0.005f));
    fc *= powf(2.f, q[PG_KEYTRACK] * (semis - 60.f) / 12.f + q[PG_VEL_CUT] * (vel - 1.f) + q[PG_ENV_CUT] * fenv + p.v[PT_CUTOFF]);
    fc = clampf(fc, 40.f, fs * 0.45f);
    if (fc < 18000) {
      float gg = tanf(PI * fc / fs), kk = 2.f * (1.f - clampf(q[PG_RESO] + p.v[PT_RESO], 0, 0.93f)), a1 = 1 / (1 + gg * (gg + kk)),
            a2 = gg * a1, a3 = gg * a2;
      int poles = q[PG_POLES] > 3 ? 2 : 1;
      for (int c = 0; c < (stereo ? 2 : 1); c++) {
        float* x = c ? b : a;
        for (int m = 0; m < poles; m++) {
          float s1 = f[c][m * 2], s2 = f[c][m * 2 + 1];
          for (int i = 0; i < BLK; i++) {
            float v3 = x[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
            s1 = 2 * v1 - s1;
            s2 = 2 * v2 - s2;
            x[i] = v2;
          }
          f[c][m * 2] = s1;
          f[c][m * 2 + 1] = s2;
        }
      }
    }
  }
  // ----- niveau et panoramique -----
  float level = velGain * q[PG_GAIN] * (z ? z->gain : 1.f) * p.v[PT_VOL] * p.v[PT_EXPR], pn = clampf(pan + p.v[PT_PAN], -1, 1),
        GL = level * sqrtf(0.5f * (1 - pn)) * 1.4142f, GR = level * sqrtf(0.5f * (1 + pn)) * 1.4142f;
  if (first) {
    gl = GL;
    gr = GR;
    first = false;
  }
  float l0 = gl * e0, r0 = gr * e0, lk = (GL * env - l0) / BLK, rk = (GR * env - r0) / BLK;
  const float* rr = stereo ? b : a;
  for (int i = 0; i < BLK; i++) {
    L[i] += a[i] * (l0 + lk * float(i + 1));
    R[i] += rr[i] * (r0 + rk * float(i + 1));
  }
  gl = GL;
  gr = GR;
  return st != FREE;
}
}  // namespace orgue
