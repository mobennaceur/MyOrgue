// Essais hors ligne du moteur : justesse, quarts de ton, enveloppes, polyphonie, charge de calcul.
#include "../../core/include/orgue.h"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <vector>
static int bad = 0;
static void ok(bool c, const char* what, double got = NAN, double want = NAN) {
  if (!c) bad++;
  printf("%s %s", c ? "ok  " : "NON ", what);
  if (!std::isnan(got)) printf("  (%.3f", got);
  if (!std::isnan(want)) printf(" / attendu %.3f", want);
  if (!std::isnan(got)) printf(")");
  printf("\n");
}
struct Out {
  std::vector<float> l, r;
};
static Out run(OrgueEngine* e, double sec, float sr, int block = 128) {
  Out o;
  int n = int(sec * sr);
  o.l.resize(n);
  o.r.resize(n);
  for (int i = 0; i < n; i += block) {
    int k = std::min(block, n - i);
    orgue_render(e, &o.l[i], &o.r[i], k);
  }
  return o;
}
static double rms(const std::vector<float>& v, size_t a = 0, size_t b = 0) {
  if (!b) b = v.size();
  double s = 0;
  for (size_t i = a; i < b; i++) s += double(v[i]) * v[i];
  return sqrt(s / double(b - a));
}
// fréquence fondamentale par autocorrélation normalisée et interpolation parabolique
static double pitchOf(const std::vector<float>& x, double sr, double guess) {
  size_t a = size_t(0.25 * sr), N = size_t(0.35 * sr);
  double best = -1, bl = 0;
  int lo = int(sr / guess * 0.93), hi = int(sr / guess * 1.07) + 1;
  std::vector<double> c(hi + 2);
  for (int L = lo - 1; L <= hi + 1; L++) {
    double s = 0, e = 0, f = 0;
    for (size_t i = 0; i < N; i++) {
      s += double(x[a + i]) * x[a + i + L];
      e += double(x[a + i]) * x[a + i];
      f += double(x[a + i + L]) * x[a + i + L];
    }
    c[L] = s / sqrt(e * f + 1e-12);
  }
  for (int L = lo; L <= hi; L++)
    if (c[L] > best) {
      best = c[L];
      bl = L;
    }
  int L = int(bl);
  double d = (c[L - 1] - c[L + 1]) / (2 * (c[L - 1] - 2 * c[L] + c[L + 1]));
  return sr / (L + d);
}
static void synth(OrgueEngine* e, int id, int wave) {
  float p[64] = {};
  p[PG_GAIN] = 1;
  p[PG_ATTACK] = 0.003f;
  p[PG_DECAY] = 1;
  p[PG_SUSTAIN] = 1;
  p[PG_RELEASE] = 0.1f;
  p[PG_CUTOFF] = 20000;
  p[PG_W1] = float(wave);
  p[PG_L1] = 1;
  p[PG_UNI] = 1;
  p[PG_POLES] = 2;
  p[PG_VEL] = 0.5f;
  orgue_make_synth(e, id, p);
}
int main() {
  for (float sr : {44100.f, 48000.f}) {
    OrgueEngine* e = orgue_new(sr);
    synth(e, 0, 3);
    orgue_cmd(e, CMD_PART_PROG, OP_MAIN, 0, 0, 0);
    orgue_cmd(e, CMD_ACMP, 0, 0, 0, 0);
    run(e, 0.05, sr);
    auto play = [&](int key, double guess) {
      orgue_cmd(e, CMD_KEY_DOWN, float(key), 0.8f, 0, 0);
      Out o = run(e, 0.8, sr);
      orgue_cmd(e, CMD_KEY_UP, float(key), 0, 0, 0);
      run(e, 0.5, sr);
      return pitchOf(o.l, sr, guess);
    };
    double a = play(69, 440), c = play(60, 261.6256);
    ok(fabs(1200 * log2(a / 440)) < 1, "la 440, erreur en cents", 1200 * log2(a / 440));
    ok(fabs(1200 * log2(c / 261.6256)) < 1, "do 261,6, erreur en cents", 1200 * log2(c / 261.6256));
    orgue_cmd(e, CMD_CENTS, 4, -50, 0, 0);
    double m = play(64, 320.2);
    ok(fabs(1200 * log2(m / 329.6276) + 50) < 1, "mi demi-bémol, écart en cents", 1200 * log2(m / 329.6276), -50);
    orgue_cmd(e, CMD_TRANSPOSE, 2, 0, 0, 0);
    double t = play(64, 359.4);
    ok(fabs(1200 * log2(t / 369.9944) + 50) < 1, "le quart de ton suit la transposition", 1200 * log2(t / 369.9944), -50);
    orgue_cmd(e, CMD_TRANSPOSE, 0, 0, 0, 0);
    orgue_cmd(e, CMD_SCALE_ON, 0, 0, 0, 0);
    double n = play(64, 329.6);
    ok(fabs(1200 * log2(n / 329.6276)) < 1, "maqâm coupé : mi tempéré", 1200 * log2(n / 329.6276));
    orgue_cmd(e, CMD_A4, 432, 0, 0, 0);
    double q = play(69, 432);
    ok(fabs(1200 * log2(q / 432)) < 1, "diapason 432", q, 432);
    orgue_cmd(e, CMD_A4, 440, 0, 0, 0);
    Out s = run(e, 3, sr);
    ok(rms(s.l, s.l.size() / 2) < 1e-4, "silence après relâchement", rms(s.l, s.l.size() / 2));
    for (int k = 0; k < 60; k++) orgue_cmd(e, CMD_KEY_DOWN, float(36 + k), 0.7f, 0, 0);
    auto t0 = std::chrono::steady_clock::now();
    Out big = run(e, 4, sr);
    double load = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count() / 4 * 100;
    float pk = 0;
    bool nan = false;
    for (float v : big.l) {
      pk = std::max(pk, fabsf(v));
      nan |= !(v == v);
    }
    ok(!nan && pk <= 1, "soixante notes : aucun dépassement", pk);
    printf("     charge avec 60 notes : %.1f %% d'un coeur\n", load);
    // taille de bloc irrégulière : même signal que par blocs de 128
    OrgueEngine *x = orgue_new(sr), *y = orgue_new(sr);
    for (auto* z : {x, y}) {
      synth(z, 0, 1);
      orgue_cmd(z, CMD_PART_PROG, OP_MAIN, 0, 0, 0);
      orgue_cmd(z, CMD_ACMP, 0, 0, 0, 0);
      orgue_cmd(z, CMD_KEY_DOWN, 69, 0.8f, 0, 0);
    }
    Out A = run(x, 0.5, sr, 128), B = run(y, 0.5, sr, 157);
    double d = 0;
    for (size_t i = 0; i < A.l.size(); i++) d = std::max(d, double(fabsf(A.l[i] - B.l[i])));
    ok(d < 1e-6, "blocs irréguliers sans coupure", d);
    orgue_free(x);
    orgue_free(y);
    orgue_free(e);
  }
  printf(bad ? "%d essai(s) en échec\n" : "tout est bon\n", bad);
  return bad != 0;
}
