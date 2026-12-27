// Moteur : commandes, clavier, arrangeur, lecture de fichiers, table de mixage.
#pragma once
#include "theory.h"
#include "voice.h"
#include <atomic>
namespace orgue {
constexpr int VOICES = 112, PROGS = 512, STYLES = 12, PPQ = 480, TRACKS = 10, BASE_TRACKS = 10;

// ---------- style ----------
struct Event {
  uint32_t tick;
  uint16_t dur;
  int8_t note;
  int8_t alt;
  uint8_t vel, kind, art, ms;  // ms : écart entre deux cordes d'un accord gratté, 0 = 11
};
static_assert(sizeof(Event) == 12, "format des notes de style");
enum {
  K_DRUM,
  K_ROOT,
  K_TONIC,
  K_CHORD,
  K_STAB,
  K_SET
};  // batterie, degré depuis la fondamentale, degré depuis la tonique, voix de l'accord, accord entier, changement d'accord écrit dans une intro ou une fin
enum { ART_LEGATO = 1, ART_TREMOLO = 2, ART_STRUM = 4, ART_GRACE = 8, ART_UP = 16 };
/* Disposition des accords d'une piste : serrée dans une octave, six cordes de guitare, quintes de guitare saturée, large, ou sans fondamentale (piano de jazz). */
enum { VOIC_CLOSE, VOIC_GUITAR, VOIC_POWER, VOIC_OPEN, VOIC_SHELL };
struct StyleTrack {
  uint8_t lo, hi, voicing, pad;
};
struct Style {
  uint8_t* mem = nullptr;
  int bar = 1920, beats = 4, beatTicks = 480;
  float bpm = 100;
  int bars[SEC_COUNT];
  const Event* ev[SEC_COUNT][TRACKS];
  int n[SEC_COUNT][TRACKS];
  StyleTrack tr[TRACKS];
  ~Style() { free(mem); }
};
Style* styleFrom(const uint8_t* d, int size);
struct ChartBar {
  uint8_t section, root, flags, style;
};  // section 255 : inchangée ; root 255 : inchangé, 0 à 6 : degré ; flags 1 : relance (fill) sur cette mesure
struct Chart {
  ChartBar* b = nullptr;
  int n = 0;
  ~Chart() { free(b); }
};

// ---------- fichier MIDI et audio importés ----------
struct SongEvent {
  uint32_t tick;
  uint8_t st, a, b, ch;
};
struct Song {
  SongEvent* e = nullptr;
  int n = 0;
  float ppq = 480;
  ~Song() { free(e); }
};
struct Audio {
  int16_t* d = nullptr;
  int n = 0;
  float rate = 44100;
  ~Audio() { free(d); }
};

struct Cmd {
  int op;
  float a, b, c, d;
  void* p;
};
/* Réglages joués au moment exact où un style prend la main : sons des pistes, niveaux, tempo. */
struct Setup {
  Cmd* c = nullptr;
  int n = 0;
  ~Setup() { free(c); }
};
/* File sans attente côté audio ; un court verrou sépare seulement les fils qui déposent. */
template <typename T, int N>
struct Ring {
  T q[N];
  std::atomic<uint32_t> w{0}, r{0};
  std::atomic_flag lock = ATOMIC_FLAG_INIT;
  bool push(const T& x) {
    while (lock.test_and_set(std::memory_order_acquire)) {
    }
    uint32_t i = w.load(std::memory_order_relaxed);
    bool ok = i - r.load(std::memory_order_acquire) < N;
    if (ok) {
      q[i % N] = x;
      w.store(i + 1, std::memory_order_release);
    }
    lock.clear(std::memory_order_release);
    return ok;
  }
  bool pop(T& x) {
    uint32_t i = r.load(std::memory_order_relaxed);
    if (i == w.load(std::memory_order_acquire)) return false;
    x = q[i % N];
    r.store(i + 1, std::memory_order_release);
    return true;
  }
};
struct Trash {
  int kind;
  void* p;
};
struct RecEvent {
  float t, tick, part, key, cents, vel;
};

struct Channel {
  float v[CH_COUNT] = {0.8f, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0}, gl = 0, gr = 0, peak = 0;
  Biquad low, mid, high;
  Rotary* rot = nullptr;
  alignas(16) float L[BLK], R[BLK];
  bool active = false;
};
struct Sounding {
  uint32_t id = 0;
  double end = 0, born = 0;
  int track = 0, kind = 0, note = 0, alt = 0, key = 0, art = 0;
  float vel = 0;
};  // note de style en cours
struct Repeat {
  bool on = false;
  int part = 0, key = 0, count = 0;
  float pitch = 0, vel = 0;
  double next = 0, end = -1;
  uint32_t id = 0;
  bool fromKey = false;
};

inline bool isIntro(int s) { return s == SEC_INTRO || s == SEC_INTRO2 || s == SEC_INTRO3; }
inline bool isEnding(int s) { return s == SEC_ENDING || s == SEC_ENDING2 || s == SEC_ENDING3; }
inline bool isMain(int s) { return s >= SEC_A && s <= SEC_D; }
inline bool isFill(int s) { return s >= SEC_FILL_A && s <= SEC_FILL_D; }

class Engine {
 public:
  explicit Engine(float sr);
  ~Engine();
  void render(float* l, float* r, int n);
  bool post(int op, float a = 0, float b = 0, float c = 0, float d = 0, void* p = nullptr) { return cmds.push({op, a, b, c, d, p}); }
  void collect();
  void midi(const uint8_t* b, int n);
  float state[ST_COUNT] = {};
  Ring<RecEvent, 8192> rec;
  float fs;
  int tapeDrain(int16_t* out, int max);

 private:
  Ring<Cmd, 2048> cmds;
  Ring<Trash, 512> trash;
  Program* progs[PROGS] = {};
  Part parts[OP_PARTS];
  Channel ch[OP_CHANNELS];
  Voice voice[VOICES];
  Rng rng;
  uint32_t nextId = 1, clock = 0;
  Tuning tune;
  Harmony harm;
  int harmMode = HARM_MODAL;
  // transport
  Style* style[STYLES] = {};
  Setup* setup[STYLES] = {};
  int cur = 0, wantStyle = -1;
  bool playing = false, paused = false, sync = false, autoFill = true, acmp = true, haveChord = false;
  int section = SEC_A, mainSec = SEC_A, pending = -1, afterFill = -1, bar = 0, barsPlayed = 0, idx[TRACKS] = {};
  int introArmed = -1;
  int chordWait = 0;  // les doigts d'un accord n'arrivent jamais ensemble : on attend quelques millisecondes avant de le lire
  bool startWait = false;
  bool rootDue = false;  // un accord vient de changer : la basse doit dire sa fondamentale
  int baseRoot = 0, baseType = CH_ROOT;  // l'accord joué ; une intro ou une fin le fait marcher par sa propre suite
  struct {
    bool on = false;
    int up = 0, type = 0, upMinor = 0, typeMinor = 0;
  } walk;
  double barTick = 0, now = 0;
  float bpm = 100, human = 0.5f, thin = 0, thinGain = 1;
  bool trackOn[TRACKS];
  Sounding snd[96];
  Chart* chart = nullptr;
  int chartMode = 0, chartPos = 0;
  int countIn = 0;
  double countTick = 0;
  int counting = 0;
  int meterBeats = 4, meterUnit = 480;
  // clavier
  uint8_t down[128] = {}, zone[128] = {};
  int split = 54;
  bool splitOn = false, partOn[4] = {true, false, false, false};
  int chordMode = 1;
  bool chordHold = true;
  Detected chord;
  bool firdash = false;
  float firRate = 0;
  Repeat rep[24];
  int bendRange = 2;
  float velCurve = 1, velFixed = 0;
  bool drone = false;
  int droneDeg = 4;
  uint32_t droneId[3] = {};
  float droneVel = 0.6f;
  bool metro = false;
  float metroVol = 0.6f;
  double metroTick = 0;
  float mPh = 0, mEnv = 0, mHz = 0;
  // lecture de fichiers
  Song* song = nullptr;
  bool songOn = false;
  double songTick = 0;
  int songIdx = 0;
  float songBpm = 120, songSpeed = 1;
  int songShift = 0;
  uint16_t songMute = 0;
  uint32_t songNote[16][128] = {};
  Audio* audio = nullptr;
  bool audioOn = false;
  double audioPos = 0;
  float audioGain = 0.8f, audioA = 0, audioB = 0;
  // effets et sortie
  Reverb reverb;
  Chorus chorus;
  Echo echo;
  Limiter limiter;
  Biquad eq[5];
  float revLevel = 1, choLevel = 1, dlyLevel = 1, dlyBeats = 0.75f, master = 0.85f, mg = 0.85f;
  int revType = 2;
  float revTime = 2.2f, revTone = 0.45f;
  bool rotFast = false;
  bool recOn = false, tapeOn = false;
  int16_t* tape = nullptr;
  uint32_t tapeN = 0;
  std::atomic<uint32_t> tapeW{0}, tapeR{0};
  double seconds = 0;
  float restL[BLK] = {}, restR[BLK] = {};
  int restN = 0;

  void exec(const Cmd& c);
  void step(float* l, float* r);
  void dirtyTrash(int kind, void* p) {
    if (p && !trash.push({kind, p})) {
    }
  }
  // notes
  uint32_t start(int part, float pitch, int key, float vel, bool held, int delay = 0, uint32_t id = 0);
  Voice* grab();
  void stopId(uint32_t id, bool fast = false);
  void stopPart(int part, bool fast);
  void log(int part, int key, float cents, float vel);
  void keyDown(int key, float vel);
  void keyUp(int key);
  void sustain(bool on);
  void allOff();
  void playRight(int key, float vel, int part);
  bool monoOf(int part) const;
  void addRepeat(int part, int key, float pitch, float vel, double end, bool fromKey);
  void runRepeats(double t1);
  // arrangeur
  Style* st() { return style[cur]; }
  void useStyle(int i);
  void begin();
  void halt();
  void suspend(bool on);
  void silence();
  void setSection(int s, bool keepBeat);
  void request(int s);
  void nextBar();
  void advance(double dt);
  void fire(double a, double b);
  void play(int track, const Event& e);
  int place(int track, int k, bool tonic) const;
  int keyOf(int track, const Sounding& s) const;
  int chordKeys(int track, int* v) const;
  void newChord(int root, int type);
  void harmonize();
  void revoice();
  void sayRoot(Sounding& s);
  void chordFromKeys();
  void updateDrone();
  void readChart();
  void endNotes(bool all);
  void songStep(double dt);
  void songStop();
  void click(int beat, bool first);
  void publish();
};
}  // namespace orgue
