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
  CH_DIM7,
  CH_7SUS4,
  CH_9,
  CH_M9,
  CH_MAJ9,
  CH_ADD9,
  CH_MADD9,
  CH_MMAJ7,
  CH_7AUG,
  CH_7B9,
  CH_N
};
struct ChordShape {
  uint8_t type;
  uint16_t mask;
  uint8_t tones[5];
  uint8_t n;
};
static const ChordShape SHAPES[] = {
    // du plus précis au plus simple
    {CH_9, 0b010010010101, {0, 4, 7, 10, 14}, 5},    {CH_9, 0b010000010101, {0, 4, 7, 10, 14}, 5},  {CH_M9, 0b010010001101, {0, 3, 7, 10, 14}, 5},
    {CH_M9, 0b010000001101, {0, 3, 7, 10, 14}, 5},   {CH_MAJ9, 0b100010010101, {0, 4, 7, 11, 14}, 5}, {CH_7B9, 0b010010010011, {0, 4, 7, 10, 13}, 5},
    {CH_ADD9, 0b000010010101, {0, 4, 7, 14}, 4},     {CH_MADD9, 0b000010001101, {0, 3, 7, 14}, 4},    {CH_DIM7, 0b001001001001, {0, 3, 6, 9}, 4},
    {CH_7SUS4, 0b010010100001, {0, 5, 7, 10}, 4},    {CH_MMAJ7, 0b100010001001, {0, 3, 7, 11}, 4},    {CH_7AUG, 0b010100010001, {0, 4, 8, 10}, 4},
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
  int tone[5] = {0, 7, 12, 0, 0};
  int tones = 2;
  bool plain = false;  // plain : accords et basses tempérés, sans quart de ton
  /* Gamme d'une ligne écrite en degrés sur un accord tonal : la tierce, la quinte et la septième sont celles de l'accord joué. */
  static const int* scaleOf(int chord) {
    static const int MAJ[7] = {0, 2, 4, 5, 7, 9, 11}, DOM[7] = {0, 2, 4, 5, 7, 9, 10}, MIN[7] = {0, 2, 3, 5, 7, 8, 10}, MI6[7] = {0, 2, 3, 5, 7, 9, 10},
                     MMA[7] = {0, 2, 3, 5, 7, 9, 11}, DIM[7] = {0, 2, 3, 5, 6, 8, 9}, HDI[7] = {0, 2, 3, 5, 6, 8, 10}, AUG[7] = {0, 2, 4, 5, 8, 9, 10},
                     SU4[7] = {0, 2, 5, 5, 7, 9, 10}, SU2[7] = {0, 2, 2, 5, 7, 9, 10}, B9[7] = {0, 1, 4, 5, 7, 8, 10};
    switch (chord) {
      case CH_7: case CH_9: return DOM;
      case CH_MIN: case CH_M7: case CH_M9: case CH_MADD9: return MIN;
      case CH_M6: return MI6;
      case CH_MMAJ7: return MMA;
      case CH_DIM: case CH_DIM7: return DIM;
      case CH_HDIM: return HDI;
      case CH_AUG: case CH_7AUG: return AUG;
      case CH_SUS4: case CH_7SUS4: return SU4;
      case CH_SUS2: return SU2;
      case CH_7B9: return B9;
      default: return MAJ;
    }
  }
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
    memcpy(alt, scaleOf(chord), sizeof alt);
    tones = 0;
    tone[tones++] = 0;
    plain = false;
    if (mode == HARM_WESTERN && chord != CH_NEUTRAL) {
      plain = true;
      if (chord > CH_FIFTH) {
        const ChordShape& s = shapeOf(chord);
        tones = 0;
        for (int i = 0; i < s.n; i++) tone[tones++] = s.tones[i];
        R = -1;
        return;
      }
      if (chord == CH_FIFTH || R < 0) {  // quinte seule, ou fondamentale étrangère à la gamme : ni majeur ni mineur imposé
        if (chord == CH_ROOT) tone[tones++] = 4;
        tone[tones++] = 7;
        R = -1;
        return;
      }
      // une seule touche : l'accord de la gamme en cours, arrondi au demi-ton
      int k0 = t.deg[R], third = t.deg[(R + 2) % 7] + (R + 2 >= 7 ? 12 : 0) - k0, fifth = t.deg[(R + 4) % 7] + (R + 4 >= 7 ? 12 : 0) - k0;
      bool minor = third <= 3;
      type = minor ? (fifth < 7 ? CH_DIM : CH_MIN) : (fifth > 7 ? CH_AUG : CH_MAJ);
      tone[tones++] = minor ? 3 : 4;
      tone[tones++] = fifth < 7 ? 6 : fifth > 7 ? 8 : 7;
      memcpy(alt, scaleOf(type), sizeof alt);
      R = -1;
      return;
    }
    bool minor = alt[2] == 3;
    if (R < 0) {
      if (chord > CH_FIFTH && chord != CH_SUS4 && chord != CH_SUS2 && chord != CH_7SUS4) tone[tones++] = minor ? 3 : 4;
      tone[tones++] = alt[4];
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
  int third() const { return tones > 1 && tone[1] >= 2 && tone[1] <= 5 ? tone[1] : -1; }
  int fifth() const {
    for (int i = 1; i < tones; i++)
      if (tone[i] >= 6 && tone[i] <= 8) return tone[i];
    return 7;
  }
  int seventh() const {
    for (int i = 1; i < tones; i++)
      if (tone[i] >= 9 && tone[i] <= 11) return tone[i];
    return -1;
  }
};
}  // namespace orgue
