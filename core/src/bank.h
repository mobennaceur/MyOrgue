// Programmes sonores : zones d'échantillons ou synthèse par tables d'ondes.
#pragma once
#include "dsp.h"
#include "../include/orgue.h"
namespace orgue {
struct Sample {
  const int16_t* d = nullptr;
  uint32_t n = 0;
  float rate = 44100;
  uint32_t ls = 0, le = 0;
  uint8_t ch = 1;
};
struct Zone {
  uint8_t klo, khi, vlo, vhi, rrN, rrI, loop, excl;  // loop : 0 sans, 1 en boucle, 2 en boucle tant que la touche est tenue
  float root, gain, pan;
  int32_t sample;
  float atk, hold, dec, sus, rel, fc;
  uint32_t pad[4];
};
static_assert(sizeof(Zone) == 64, "format des zones");
struct PackHead {
  char magic[4];
  uint32_t nz, ns, codec, ch, rate, frames, bytes;
};  // codec : 0 = PCM 16 bits, 1 = Vorbis ; un seul flux par banque
struct PackSample {
  uint32_t start, frames, ls, le;
};
static_assert(sizeof(PackHead) == 32 && sizeof(PackSample) == 16, "format des banques");

constexpr int WAVE_N = 2048, WAVE_LV = 11;
enum {
  W_NONE,
  W_SINE,
  W_TRI,
  W_SAW,
  W_SQUARE,
  W_PULSE,
  W_THIN,
  W_BARS,
  W_REED,
  W_COMBO_FLUTE,
  W_COMBO_REED,
  W_COMBO_STRING,
  W_VOX,
  W_WOOD,
  W_ZOKRA,
  W_COUNT
};
struct Waves {
  float t[W_COUNT][WAVE_LV][WAVE_N + 1];
};
const Waves& waves();
void buildWave(float out[WAVE_LV][WAVE_N + 1], const float* amp, const float* phase, int harmonics);

struct Program {
  float p[PG_COUNT];
  Zone* z = nullptr;
  int nz = 0;
  Sample* s = nullptr;
  int ns = 0;
  void* mem = nullptr;
  void* mem2 = nullptr;
  float (*bars)[WAVE_N + 1] = nullptr;
  uint8_t rr[128] = {};
  bool synth() const { return nz == 0; }
  void makeBars();
  ~Program();
};
Program* programFromPack(const uint8_t* data, int size);
/* Prend possession d'une banque déjà décompressée, allouée par malloc. */
Program* programAdopt(uint8_t* m, int size);
int expandPack(const uint8_t* data, int size, uint8_t** out, int* outSize);
void defaultParams(float* p);
}  // namespace orgue
