// Une voix : un échantillon lu à n'importe quelle hauteur, ou jusqu'à trois oscillateurs, puis filtre, enveloppe et panoramique.
#pragma once
#include "bank.h"
namespace orgue {
struct Part {
  int prog = -1;
  float v[PT_COUNT];
  float bend = 0, mod = 0;
  bool sustain = false;
  int stack[16];
  int held = 0;
  float lastPitch = -1;
  Part() {
    memset(v, 0, sizeof v);
    v[PT_VOL] = 1;
    v[PT_EXPR] = 1;
    v[PT_SCALE] = 1;
    v[PT_VIB] = 1;
    v[PT_MONO] = -1;
    v[PT_GLIDE] = -1;
  }
};
struct Voice {
  enum { FREE, ON, RELEASED, KILLED };
  uint8_t st = FREE, part = 0, stage = 0, fstage = 0;
  bool held = false, pedal = false;
  int key = 0, delay = 0;
  uint32_t id = 0, age = 0;
  Program* g = nullptr;
  const Zone* z = nullptr;
  const Sample* s = nullptr;
  double pos = 0;
  float pitch = 0, goal = 0, glide = 1, vel = 1, velGain = 1, env = 0, hold = 0, fenv = 0, scoop = 0, fm = 1, perc = 0, click = 0, pan = 0,
        choke = 0;
  float ph[3][7] = {}, percPh = 0, vibPh = 0, vibT = 0, tremPh = 0, f[2][4] = {}, nz[2] = {0, 0}, nf = 0, gl = 0, gr = 0;
  bool first = true;
  void start(Program* prog, const Zone* zone, int pt, int k, float semis, float velocity, uint32_t ident, uint32_t now, Rng& rng);
  void release() {
    if (st == ON) {
      st = RELEASED;
      held = pedal = false;
    }
  }
  void kill() {
    if (st != FREE) {
      st = KILLED;
      held = pedal = false;
    }
  }
  // Ajoute BLK images dans le bus de la piste. Rend faux quand la voix est terminée.
  bool render(const Part& p, float fs, float* L, float* R, Rng& rng);
};
}  // namespace orgue
