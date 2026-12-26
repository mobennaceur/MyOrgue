// Accordage au quart de ton, reconnaissance d'accords et harmonie modale.
#pragma once
#include "dsp.h"
namespace orgue {
enum Chord {
  CH_NONE,
  CH_ROOT,
  CH_FIFTH,
  CH_MAJ,
  CH_MIN,
  CH_7,
  CH_M7,
  CH_MAJ7,
  CH_6,
  CH_M6,
  CH_SUS4,
  CH_SUS2,
  CH_DIM,
  CH_HDIM,
  CH_AUG,
  CH_NEUTRAL,
  CH_N
};
struct ChordShape {
  uint8_t type;
  uint16_t mask;
  uint8_t tones[4];
  uint8_t n;
};
static const ChordShape SHAPES[] = {
    // du plus précis au plus simple
    {CH_MAJ7, 0b100010010001, {0, 4, 7, 11}, 4}, {CH_7, 0b010010010001, {0, 4, 7, 10}, 4},   {CH_M7, 0b010010001001, {0, 3, 7, 10}, 4},
    {CH_HDIM, 0b010001001001, {0, 3, 6, 10}, 4}, {CH_6, 0b001010010001, {0, 4, 7, 9}, 4},    {CH_M6, 0b001010001001, {0, 3, 7, 9}, 4},
    {CH_MAJ, 0b000010010001, {0, 4, 7, 0}, 3},   {CH_MIN, 0b000010001001, {0, 3, 7, 0}, 3},  {CH_DIM, 0b000001001001, {0, 3, 6, 0}, 3},
    {CH_AUG, 0b000100010001, {0, 4, 8, 0}, 3},   {CH_SUS4, 0b000010100001, {0, 5, 7, 0}, 3}, {CH_SUS2, 0b000010000101, {0, 2, 7, 0}, 3},
    {CH_7, 0b010000010001, {0, 4, 7, 10}, 4},    {CH_M7, 0b010000001001, {0, 3, 7, 10}, 4},  {CH_7, 0b010010000001, {0, 7, 10, 0}, 3},
    {CH_MAJ, 0b000000010001, {0, 4, 7, 0}, 3},   {CH_MIN, 0b000000001001, {0, 3, 7, 0}, 3},  {CH_FIFTH, 0b000010000001, {0, 7, 0, 0}, 2},
    {CH_ROOT, 0b000000000001, {0, 0, 0, 0}, 1},
};
struct Detected {
  int root = -1, type = CH_NONE, bass = -1;
};
/* Cherche l'accord formé par les touches tenues. La note la plus grave est essayée d'abord comme fondamentale. */
inline Detected detectChord(const uint8_t* down, int from, int to) {
  int pcs = 0, low = -1, count = 0;
  for (int k = from; k < to; k++)
    if (down[k]) {
      if (low < 0) low = k;
      pcs |= 1 << (k % 12);
      count++;
    }
  Detected r;
  if (!count) return r;
  r.bass = low % 12;
  auto rot = [&](int root) {
    int m = 0;
    for (int i = 0; i < 12; i++)
      if (pcs >> ((root + i) % 12) & 1) m |= 1 << i;
    return m;
  };
  for (int pass = 0; pass < 12; pass++) {
    int root = (r.bass + pass) % 12;
    if (!(pcs >> root & 1)) continue;
    int m = rot(root);
    for (auto& s : SHAPES)
      if (m == s.mask && (pass == 0 || s.n >= 3)) {
        r.root = root;
        r.type = s.type;
        return r;
      }
  }
  r.root = r.bass;
  int m = rot(r.bass);
  bool m3 = m >> 3 & 1, M3 = m >> 4 & 1, p5 = m >> 7 & 1;
  r.type = M3 ? CH_MAJ : m3 ? CH_MIN : p5 ? CH_FIFTH : CH_ROOT;
  return r;  // grappe non répertoriée : tierce et quinte seulement
}
inline const ChordShape& shapeOf(int type) {
  for (auto& s : SHAPES)
    if (s.type == type) return s;
  return SHAPES[sizeof(SHAPES) / sizeof(SHAPES[0]) - 1];
}

enum { HARM_MODAL, HARM_DRONE, HARM_WESTERN };
struct Tuning {
  float cents[12] = {};
  float a4 = 440;
  int transpose = 0;
  bool on = true;
  int tonic = 0;
  int deg[7] = {0, 2, 4, 5, 7, 9, 11};
  int ghammaz = 4;
  float pitch(int key, bool scale) const {
    return float(key + transpose) + (scale && on ? cents[modi(key, 12)] * 0.01f : 0.f) + 12.f * log2f(a4 / 440.f);
  }
  float centsOf(int key) const { return float(key) * 100.f + (on ? cents[modi(key, 12)] : 0.f); }
};
/* Harmonie en cours : une fondamentale, soit degré du maqâm (R de 0 à 6), soit note étrangère au mode (R = -1). */
struct Harmony {
  int R = 0, pc = 0, type = CH_ROOT, alt[7] = {0, 2, 4, 5, 7, 9, 11};
  int tone[4] = {0, 7, 12, 0};
  int tones = 2;
  bool plain = false;  // plain : accords tempérés, sans quart de ton
  void set(const Tuning& t, int rootPc, int chord, int mode) {
    pc = rootPc;
    type = chord;
    R = -1;
    for (int i = 0; i < 7; i++)
      if (modi(t.tonic + t.deg[i], 12) == rootPc) {
        R = i;
        break;
      }
    if (mode == HARM_DRONE) {
      R = 0;
      pc = modi(t.tonic + t.deg[0], 12);
    }
    bool minor = chord == CH_MIN || chord == CH_M7 || chord == CH_M6 || chord == CH_DIM || chord == CH_HDIM;
    static const int MA[7] = {0, 2, 4, 5, 7, 9, 10}, MI[7] = {0, 2, 3, 5, 7, 8, 10};
    memcpy(alt, minor ? MI : MA, sizeof alt);
    tones = 0;
    tone[tones++] = 0;
    plain = false;
    if (mode == HARM_WESTERN && chord > CH_FIFTH && chord != CH_NEUTRAL) {
      const ChordShape& s = shapeOf(chord);
      tones = 0;
      for (int i = 0; i < s.n; i++) tone[tones++] = s.tones[i];
      plain = true;
      return;
    }
    if (R < 0) {
      if (chord == CH_MAJ || chord == CH_7 || chord == CH_6 || chord == CH_MAJ7)
        tone[tones++] = 4;
      else if (minor)
        tone[tones++] = 3;
      tone[tones++] = chord == CH_DIM || chord == CH_HDIM ? 6 : 7;
      return;
    }
    if (mode == HARM_DRONE) {
      int g = t.deg[modi(t.ghammaz, 7)] - t.deg[0];
      tone[tones++] = g;
      return;
    }
    // Harmonie modale : la tierce n'est gardée que si le maqâm la donne franchement mineure ou majeure ; une tierce neutre (Rast, Sikah...)
    // est remplacée par la quinte à vide.
    int k0 = t.tonic + t.deg[R], third = t.tonic + t.deg[(R + 2) % 7] + (R + 2 >= 7 ? 12 : 0),
        fifth = t.tonic + t.deg[(R + 4) % 7] + (R + 4 >= 7 ? 12 : 0);
    float c3 = t.centsOf(third) - t.centsOf(k0), c5 = t.centsOf(fifth) - t.centsOf(k0);
    if (fabsf(c3 - 300) < 26 || fabsf(c3 - 400) < 26) tone[tones++] = third - k0;
    if (fabsf(c5 - 700) < 26)
      tone[tones++] = fifth - k0;
    else if (tones == 1) {
      int fourth = t.tonic + t.deg[(R + 3) % 7] + (R + 3 >= 7 ? 12 : 0);
      if (fabsf(t.centsOf(fourth) - t.centsOf(k0) - 500) < 26) tone[tones++] = fourth - k0;
    }
  }
  /* Touche du degré d compté depuis la fondamentale, sans octave de référence. */
  int key(const Tuning& t, int d) const {
    if (R >= 0) {
      int x = R + d;
      return t.tonic + t.deg[modi(x, 7)] + 12 * divi(x, 7);
    }
    return pc + alt[modi(d, 7)] + 12 * divi(d, 7);
  }
};
}  // namespace orgue
