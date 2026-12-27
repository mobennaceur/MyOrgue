#include "engine.h"
#include <initializer_list>
#include <new>
namespace orgue {
enum { C_PROGRAM = 200, C_STYLE, C_CHART_DATA, C_SONG_DATA, C_AUDIO_DATA, C_SETUP };
enum { T_PROGRAM, T_STYLE, T_CHART, T_SONG, T_AUDIO, T_SETUP };
static inline int beatOf(double tick, int unit) { return int((tick + 1e-6) / unit); }

Engine::Engine(float sr) : fs(sr) {
  waves();
  reverb.init(sr);
  chorus.init(sr);
  echo.init(sr);
  limiter.init(sr);
  for (auto& t : trackOn) t = true;
  for (int i = 0; i < OP_CHANNELS; i++) {
    parts[i].v[PT_ROUTE] = float(i);
    if (i >= OP_MAIN) {
      ch[i].rot = new (std::nothrow) Rotary();
      if (ch[i].rot) ch[i].rot->init(sr);
    }
  }
  for (int i = OP_SONG; i < OP_PARTS; i++) {
    parts[i].v[PT_ROUTE] = OP_PIANO;
    parts[i].v[PT_SCALE] = 0;
  }  // un fichier MIDI garde ses propres hauteurs
  parts[OP_DRUMS].v[PT_SCALE] = parts[OP_PERC].v[PT_SCALE] = 0;
  harm.set(tune, 0, CH_ROOT, harmMode);
  tapeN = uint32_t(sr * 4);
  tape = (int16_t*)calloc(tapeN, 4);
}
Engine::~Engine() {
  collect();
  for (auto p : progs) delete p;
  for (auto s : style) delete s;
  for (auto s : setup) delete s;
  delete chart;
  delete song;
  delete audio;
  for (auto& c : ch) delete c.rot;
  free(tape);
}
void Engine::collect() {
  Trash t;
  while (trash.pop(t)) switch (t.kind) {
      case T_PROGRAM: delete (Program*)t.p; break;
      case T_STYLE: delete (Style*)t.p; break;
      case T_CHART: delete (Chart*)t.p; break;
      case T_SONG: delete (Song*)t.p; break;
      case T_AUDIO: delete (Audio*)t.p; break;
      case T_SETUP: delete (Setup*)t.p; break;
    }
}

// =============================== notes ===============================
Voice* Engine::grab() {
  Voice* best = nullptr;
  float score = -1e9f;
  for (auto& v : voice) {
    if (v.st == Voice::FREE) return &v;
    float s = float(clock - v.age) * 0.001f - v.env * 30.f + (v.st == Voice::RELEASED ? 60.f : 0.f) +
              (v.st == Voice::KILLED ? 120.f : 0.f) - (v.part == OP_BASS ? 25.f : 0.f) -
              (v.part >= OP_MAIN && v.part <= OP_LEFT ? 20.f : 0.f);
    if (s > score) {
      score = s;
      best = &v;
    }
  }
  return best;
}
void Engine::log(int part, int key, float cents, float vel) {
  if (recOn) rec.push({float(seconds), float(now), float(part), float(key), cents, vel});
}
uint32_t Engine::start(int part, float pitch, int key, float vel, bool held, int delay, uint32_t id) {
  int pi = parts[part].prog;
  Program* g = pi >= 0 && pi < PROGS ? progs[pi] : nullptr;
  if (!g) return 0;
  if (!id) id = nextId++;
  int v7 = int(clampf(vel, 0, 1) * 127.f + 0.5f), k = key < 0 ? 0 : (key > 127 ? 127 : key), made = 0;
  if (g->synth()) {
    Voice* v = grab();
    v->start(g, nullptr, part, k, pitch, vel, id, clock, rng);
    v->held = held;
    v->delay = delay;
    made = 1;
  } else {
    uint8_t turn = g->rr[k]++;
    bool kit = g->p[PG_TYPE] == 9;
    int near = kit ? k : int(floorf(pitch + 0.5f));
    near = near < 0 ? 0 : (near > 127 ? 127 : near);
    for (int i = 0; i < g->nz; i++) {
      const Zone& z = g->z[i];
      if (near < z.klo || near > z.khi || v7 < z.vlo || v7 > z.vhi || (z.rrN > 1 && turn % z.rrN != z.rrI)) continue;
      if (z.excl && !made)
        for (auto& o : voice)
          if (o.st != Voice::FREE && o.part == part && o.z && o.z->excl == z.excl) o.kill();
      Voice* v = grab();
      v->start(g, &z, part, k, kit ? z.root + parts[part].v[PT_DETUNE] * 0.01f : pitch, vel, id, clock, rng);
      v->held = held;
      v->delay = delay;
      made++;
    }
  }
  if (!made) return 0;
  log(part, k, (pitch - float(k)) * 100.f, vel);
  return id;
}
void Engine::stopId(uint32_t id, bool fast) {
  if (!id) return;
  bool told = false;
  for (auto& v : voice)
    if (v.id == id && v.st == Voice::ON) {
      if (!told) {
        log(v.part, v.key, 0, 0);
        told = true;
      }
      if (fast)
        v.kill();
      else
        v.release();
    }
}
void Engine::stopPart(int part, bool fast) {
  for (auto& v : voice)
    if (v.part == part && v.st == Voice::ON) {
      log(part, v.key, 0, 0);
      if (fast)
        v.kill();
      else
        v.release();
    }
}

// =============================== clavier ===============================
bool Engine::monoOf(int part) const {
  float m = parts[part].v[PT_MONO];
  int pi = parts[part].prog;
  if (m >= 0) return m > 0.5f;
  return pi >= 0 && pi < PROGS && progs[pi] && progs[pi]->p[PG_MONO] > 0.5f;
}
void Engine::playRight(int key, float vel, int part) {
  Part& p = parts[part];
  int k = key + int(p.v[PT_OCTAVE]) * 12;
  float pitch = tune.pitch(k, p.v[PT_SCALE] > 0.5f);
  Program* g = p.prog >= 0 && p.prog < PROGS ? progs[p.prog] : nullptr;
  if (!g) return;
  if (firdash && g->p[PG_PLUCK] > 0.5f) {
    addRepeat(part, k, pitch, vel, -1, true);
    return;
  }
  if (monoOf(part)) {  // jeu lié : la voix glisse vers la nouvelle note si elle est proche, sinon elle passe le relais
    if (p.held < 16) p.stack[p.held++] = key;
    float gl = p.v[PT_GLIDE] >= 0 ? p.v[PT_GLIDE] : g->p[PG_GLIDE];
    for (auto& v : voice)
      if (v.part == part && v.st == Voice::ON) {
        if (fabsf(v.goal - pitch) <= (g->synth() ? 48.f : 3.6f)) {
          log(part, v.key, 0, 0);
          v.goal = pitch;
          v.key = k;
          v.glide = gl > 0.001f ? 1.f - expf(-float(BLK) / fs * 5.f / gl) : 1.f;
          if (gl <= 0.001f) v.pitch = pitch;
          v.held = true;
          log(part, k, (pitch - float(k)) * 100.f, vel);
          return;
        }
        v.release();
      }
  }
  start(part, pitch, k, vel, true);
}
void Engine::keyDown(int key, float vel) {
  if (key < 0 || key > 127) return;
  if (velFixed > 0)
    vel = velFixed;
  else
    vel = powf(clampf(vel, 0.02f, 1), velCurve);
  if (down[key]) keyUp(key);
  down[key] = 1;
  bool chordZone = acmp && chordMode > 0 && (chordMode == 2 || key < split);
  zone[key] = 0;
  if (chordZone) {
    if (chordWait <= 0) chordWait = int(0.024f * fs / BLK) + 1;
    if (chordMode != 2) {
      zone[key] = 2;
      if (partOn[3]) playRight(key, vel, OP_LEFT);
      if (sync && !playing) startWait = true;  // le rythme part avec l'accord complet
      return;
    }
  }
  if (sync && !playing) begin();
  if (splitOn && key < split) {
    zone[key] = 2;
    if (partOn[3]) playRight(key, vel, OP_LEFT);
    return;
  }
  zone[key] = 1;
  for (int i = 0; i < 3; i++)
    if (partOn[i]) playRight(key, vel, OP_MAIN + i);
}
void Engine::keyUp(int key) {
  if (key < 0 || key > 127 || !down[key]) return;
  down[key] = 0;
  for (auto& r : rep)
    if (r.on && r.fromKey && r.key == key + int(parts[r.part].v[PT_OCTAVE]) * 12) {
      r.on = false;
      stopId(r.id);
    }
  for (int part = OP_MAIN; part <= OP_LEFT; part++) {
    Part& p = parts[part];
    int k = key + int(p.v[PT_OCTAVE]) * 12;
    bool back = false;
    int was = p.held;
    for (int i = 0, j = 0; i < was; i++) {
      if (p.stack[i] != key)
        p.stack[j++] = p.stack[i];
      else
        p.held--;
    }
    if (monoOf(part) && p.held > 0 && was != p.held)
      for (auto& v : voice)
        if (v.part == part && v.st == Voice::ON && v.key == k) {
          int nk = p.stack[p.held - 1] + int(p.v[PT_OCTAVE]) * 12;
          float pitch = tune.pitch(nk, p.v[PT_SCALE] > 0.5f);
          if (fabsf(v.goal - pitch) <= 3.6f || (v.g && v.g->synth())) {
            log(part, v.key, 0, 0);
            v.goal = pitch;
            v.key = nk;
            log(part, nk, (pitch - float(nk)) * 100.f, v.vel);
            back = true;
          }
        }
    if (back) continue;
    for (auto& v : voice)
      if (v.part == part && v.held && v.key == k) {
        if (p.sustain) {
          v.pedal = true;
          v.held = false;
        } else {
          log(part, k, 0, 0);
          v.release();
        }
      }
  }
  if (!chordHold && (zone[key] == 2 || chordMode == 2)) {
    bool any = false;
    for (int k = 0; k < (chordMode == 2 ? 128 : split); k++) any |= down[k] != 0;
    if (!any) chordFromKeys();
  }  // au relâchement, les doigts ne quittent jamais les touches ensemble : l'accord ne change que sur une nouvelle touche
}
void Engine::sustain(bool on) {
  for (int i = OP_MAIN; i <= OP_LEFT; i++) parts[i].sustain = on;
  if (!on)
    for (auto& v : voice)
      if (v.pedal && v.st == Voice::ON) {
        log(v.part, v.key, 0, 0);
        v.release();
      }
}
void Engine::allOff() {
  memset(down, 0, sizeof down);
  for (auto& r : rep) r.on = false;
  for (auto& p : parts) {
    p.held = 0;
    p.sustain = false;
  }
  for (auto& v : voice)
    if (v.st == Voice::ON) {
      log(v.part, v.key, 0, 0);
      v.release();
    }
  for (auto& s : snd) s.id = 0;
  memset(songNote, 0, sizeof songNote);
}

// Répétition rapide du plectre (firdash) : allers et retours réguliers, un peu inégaux comme à la main.
void Engine::addRepeat(int part, int key, float pitch, float vel, double end, bool fromKey) {
  for (auto& r : rep)
    if (!r.on) {
      r = Repeat();
      r.on = true;
      r.part = part;
      r.key = key;
      r.pitch = pitch;
      r.vel = vel;
      r.next = now;
      r.end = end;
      r.fromKey = fromKey;
      return;
    }
}
void Engine::runRepeats(double t1) {
  double perSec = double(bpm) * PPQ / 60.0, best = 60;
  if (firRate > 0)
    best = perSec / firRate;
  else {
    double err = 1e9;
    for (double d : {30.0, 40.0, 60.0, 80.0, 120.0}) {
      double e = fabs(perSec / d - 12.0);
      if (e < err) {
        err = e;
        best = d;
      }
    }
  }
  for (auto& r : rep)
    while (r.on && r.next < t1) {
      if (r.end >= 0 && r.next >= r.end - 1) {
        r.on = false;
        stopId(r.id);
        break;
      }
      uint32_t old = r.id;
      float v = r.vel * (r.count == 0 ? 1.f : (r.count & 1 ? 0.7f : 0.82f)) * (1 + 0.08f * rng.b());
      r.id = start(r.part, r.pitch, r.key, v, false);
      for (auto& o : voice)
        if (o.id == old && o.st == Voice::ON) o.st = Voice::RELEASED;
      r.count++;
      r.next += best * (1 + 0.03 * double(rng.b()));
    }
}

// =============================== arrangeur ===============================
Style* styleFrom(const uint8_t* d, int size) {
  struct Head {
    char magic[4];
    uint16_t num, unit;
    float bpm;
    uint8_t bars[SEC_COUNT];
    uint8_t pad;
    StyleTrack tr[TRACKS];
    uint16_t n[SEC_COUNT][TRACKS];
  };
  Head h;
  if (size < int(sizeof h)) return nullptr;
  memcpy(&h, d, sizeof h);
  if (memcmp(h.magic, "OST2", 4) || !h.num || !h.unit) return nullptr;
  size_t total = 0;
  for (auto& s : h.n)
    for (auto k : s) total += k;
  if (size_t(size) < sizeof h + total * sizeof(Event)) return nullptr;
  Style* s = new (std::nothrow) Style();
  if (!s) return nullptr;
  s->mem = (uint8_t*)malloc(total * sizeof(Event) + 4);
  if (!s->mem) {
    delete s;
    return nullptr;
  }
  memcpy(s->mem, d + sizeof h, total * sizeof(Event));
  s->beats = h.num;
  s->beatTicks = h.unit;
  s->bar = h.num * h.unit;
  s->bpm = h.bpm;
  const Event* e = (const Event*)s->mem;
  for (int i = 0; i < SEC_COUNT; i++) {
    s->bars[i] = h.bars[i];
    for (int t = 0; t < TRACKS; t++) {
      s->ev[i][t] = e;
      s->n[i][t] = h.n[i][t];
      e += h.n[i][t];
    }
  }
  memcpy(s->tr, h.tr, sizeof s->tr);
  return s;
}
void Engine::useStyle(int i) {
  cur = i;
  if (setup[i])
    for (int k = 0; k < setup[i]->n; k++)
      if (setup[i]->c[k].op != CMD_STYLE && setup[i]->c[k].op < C_PROGRAM) exec(setup[i]->c[k]);
}
void Engine::setSection(int s, bool keepBeat) {
  Style* y = st();
  if (!y) return;
  if (y->bars[s] <= 0) {  // section absente du rythme : la plus proche de même nature
    if (isFill(s)) s = SEC_FILL_A;
    if (isIntro(s)) s = SEC_INTRO;
    if (isEnding(s)) s = SEC_ENDING;
  }
  if (y->bars[s] <= 0) {
    if (isEnding(s)) {
      halt();
      return;
    }
    s = mainSec;
  }
  section = s;
  if (walk.on) {
    walk.on = false;
    harmonize();
  }
  bar = 0;
  if (!keepBeat) barTick = 0;
  if (isMain(s)) mainSec = s;
  for (int t = 0; t < TRACKS; t++) {
    int i = 0;
    while (i < y->n[s][t] && double(y->ev[s][t][i].tick) < barTick - 0.5) i++;
    idx[t] = i;
  }
}
void Engine::begin() {
  if (!st()) return;
  if (countIn > 0 && counting == 0 && !sync) {
    counting = countIn * st()->beats;
    countTick = 0;
    sync = false;
    return;
  }
  counting = 0;
  sync = false;
  playing = true;
  paused = false;
  barsPlayed = 0;
  pending = -1;
  afterFill = -1;
  chartPos = 0;
  barTick = 0;
  metroTick = 0;
  endNotes(true);
  setSection(introArmed >= 0 ? introArmed : mainSec, false);
  introArmed = -1;
  if (chartMode) readChart();
  if (metro) click(0, true);
}
void Engine::halt() {
  playing = paused = false;
  counting = 0;
  pending = afterFill = -1;
  silence();
}
/* Coupe les notes de l'accompagnement sans toucher à celles des mains. */
void Engine::silence() {
  endNotes(true);
  for (auto& r : rep)
    if (r.on && !r.fromKey) {
      r.on = false;
      stopId(r.id);
    }
}
/* Pause : la mesure, la variation et la place dans le morceau ne bougent plus. À la reprise, les notes tenues repartent pour la durée qui leur restait. */
void Engine::suspend(bool on) {
  if (!playing || paused == on) return;
  paused = on;
  if (on) {
    silence();
    return;
  }
  Style* y = st();
  double at = double(bar) * y->bar + barTick;
  for (int t = OP_BASS; t < TRACKS; t++)
    for (int i = 0; i < y->n[section][t]; i++) {
      Event e = y->ev[section][t][i];
      double left = double(e.tick) + e.dur - at;
      if (double(e.tick) >= at) break;
      if (left < 90) continue;
      e.dur = uint16_t(left);
      play(t, e);
    }
}
void Engine::request(int s) {
  Style* y = st();
  if (!y) return;
  if (s < 0 || s >= SEC_COUNT) return;
  if (isFill(s)) s = SEC_FILL_A;
  if (!playing) {
    if (isMain(s))
      mainSec = s;
    else if (isIntro(s))
      introArmed = introArmed == s ? -1 : s;
    return;
  }
  if (isMain(s)) {  // changement de variation : une relance comble la fin de la mesure, puis la variation part au premier temps
    if (isIntro(section) || isEnding(section) || !autoFill || s == section) {
      if (s != section)
        pending = s;
      else
        pending = -1;
      if (isIntro(section)) mainSec = s;
      return;
    }
    if (barTick > y->bar - y->beatTicks * 0.75) {
      pending = s;
      return;
    }
    int f = SEC_FILL_A + (s - SEC_A);
    afterFill = s;
    setSection(f, true);
    return;
  }
  if (s == SEC_FILL_A) {
    int back = isMain(section) ? section : mainSec;
    if (barTick > y->bar - y->beatTicks * 0.5) {
      pending = SEC_FILL_A + (back - SEC_A);
      afterFill = back;
      return;
    }
    afterFill = back;
    setSection(SEC_FILL_A + (back - SEC_A), true);
    return;
  }
  if (s == SEC_BREAK) {
    afterFill = isMain(section) ? section : mainSec;
    if (barTick > y->bar - y->beatTicks * 0.5) {
      pending = SEC_BREAK;
      return;
    }
    setSection(SEC_BREAK, true);
    return;
  }
  if (isEnding(s) && isEnding(section)) {
    bpm *= 0.86f;
    return;
  }  // second appui : la fin ralentit
  pending = s;
}
void Engine::readChart() {
  if (!chart || chart->n == 0) return;
  if (chartPos >= chart->n) {
    if (chartMode == 2)
      chartPos = 0;
    else {
      chartMode = 0;
      pending = afterFill = -1;
      setSection(SEC_ENDING, false);
      return;
    }
  }
  const ChartBar& b = chart->b[chartPos++];
  if (b.style < STYLES && b.style != cur && style[b.style]) {
    useStyle(b.style);
    setSection(mainSec, false);
  }
  if (b.root != 255) {
    haveChord = true;
    newChord(modi(tune.tonic + tune.deg[b.root % 7], 12), CH_ROOT);
  }
  if (b.section < SEC_COUNT && b.section != section) {
    setSection(b.section, false);
    pending = -1;
    afterFill = -1;
  }
  if (b.flags & 1 && isMain(section)) {
    afterFill = section;
    setSection(SEC_FILL_A + (section - SEC_A), false);
  }
}
void Engine::nextBar() {
  Style* y = st();
  bar++;
  barsPlayed++;
  barTick = 0;
  bool chartDone = false;
  if (wantStyle >= 0) {
    if (style[wantStyle]) {
      useStyle(wantStyle);
      y = st();
      setSection(pending >= 0 ? pending : (afterFill >= 0 ? afterFill : mainSec), false);
      pending = -1;
      afterFill = -1;
    }
    wantStyle = -1;
  } else if (pending >= 0) {
    int s = pending;
    pending = -1;
    if (isMain(s)) afterFill = -1;
    setSection(s, false);
  } else if (bar >= y->bars[section]) {
    if (isEnding(section)) {
      halt();
      return;
    }
    if (isIntro(section))
      setSection(mainSec, false);
    else if (section >= SEC_FILL_A) {
      int s = afterFill >= 0 ? afterFill : mainSec;
      afterFill = -1;
      setSection(s, false);
    } else {
      setSection(section, false);
    }
  }
  if (chartMode && !chartDone && !isEnding(section)) readChart();
}
int Engine::place(int track, int k, bool tonic) const {
  const Style* y = style[cur];
  int lo = y ? y->tr[track].lo : 48;
  int root = tonic ? tune.tonic + tune.deg[0] : harm.key(tune, 0);
  int shift = 12 * int(ceilf(float(lo - root) / 12.f));
  (void)k;
  return shift;
}
int Engine::keyOf(int track, const Sounding& s) const {
  if (s.note >= 53 && s.note <= 67 && (s.kind == K_TONIC || s.kind == K_ROOT)) {
    Sounding g = s;
    bool home = s.kind == K_TONIC || harm.R == 0;
    g.note = (home ? modi(tune.ghammaz, 7) : 4) + 7 * (s.note - 60);
    return keyOf(track, g);
  }  // « g » : le ghammaz du maqâm, repos principal de la mélodie
  if (s.kind == K_TONIC) {
    Harmony h = harm;
    h.R = 0;
    h.pc = tune.tonic;
    int k = h.key(tune, s.note) + s.alt;
    return k + place(track, k, true);
  }
  if (s.kind == K_ROOT) {
    // alt de 20 à 31 : intervalle fixe au-dessus de la fondamentale (3m, 7m…), quel que soit l'accord ; note n'y porte que l'octave
    int k = s.alt >= 20 ? harm.key(tune, 0) + s.alt - 20 + 12 * divi(s.note, 7) : harm.key(tune, s.note) + s.alt;
    return k + place(track, k, false);
  }
  int v[8], c = chordKeys(track, v);
  if (!c) return 48;
  const Style* y = style[cur];
  if (y && y->tr[track].voicing == VOIC_GUITAR) return v[modi(s.note, c)];
  return v[modi(s.note, c)] + 12 * divi(s.note, c);
}
/* Notes de l'accord en cours, du grave à l'aigu, selon la disposition de la piste. */
int Engine::chordKeys(int track, int* v) const {
  const Style* y = style[cur];
  int lo = y ? y->tr[track].lo : 48, mode = y ? int(y->tr[track].voicing) : int(VOIC_CLOSE), root = harm.key(tune, 0), c = 0, base = lo + modi(root - lo, 12);
  int t3 = harm.third(), t5 = harm.fifth(), t7 = harm.seventh();
  if (mode == VOIC_GUITAR) {  // fondamentale, quinte, octave (ou septième), tierce, quinte, octave : la forme que la main d'un guitariste déplace sur le manche
    v[c++] = base;
    v[c++] = base + t5;
    v[c++] = base + (t7 >= 0 ? t7 : 12);
    if (t3 >= 0)
      v[c++] = base + 12 + t3;
    else
      v[c++] = base + 12;
    v[c++] = base + 12 + t5;
    v[c++] = base + 24;
    return c;
  }
  if (mode == VOIC_POWER) {
    v[c++] = base;
    v[c++] = base + t5;
    v[c++] = base + 12;
    return c;
  }
  if (mode == VOIC_OPEN) {
    v[c++] = base;
    v[c++] = base + t5;
    v[c++] = base + 12 + (t3 >= 0 ? t3 : 0);
    if (t7 >= 0) v[c++] = base + 12 + t7;
    return c;
  }
  int pick[6], n = 0;
  if (mode == VOIC_SHELL && harm.plain && t3 >= 0) {  // sans fondamentale : tierce, sixte ou septième, neuvième
    pick[n++] = t3;
    pick[n++] = t5;
    pick[n++] = t7 >= 0 ? t7 : (t3 == 3 ? 10 : 9);
    if (t5 == 7) pick[n++] = 14;
  } else
    for (int i = harm.tones > 4 ? 1 : 0; i < harm.tones; i++) pick[n++] = harm.tone[i];  // un accord de neuvième laisse la fondamentale à la basse
  for (int i = 0; i < n; i++) {
    int k = lo + modi(root + pick[i] - lo, 12);
    bool dup = false;
    for (int j = 0; j < c; j++) dup |= v[j] == k;
    if (!dup) v[c++] = k;
  }
  for (int i = 1; i < c; i++)
    for (int j = i; j > 0 && v[j] < v[j - 1]; j--) {
      int t = v[j];
      v[j] = v[j - 1];
      v[j - 1] = t;
    }
  return c;  // accord resserré dans une octave : les voix bougent peu d'un accord à l'autre
}
void Engine::play(int track, const Event& e) {
  if (e.kind == K_SET) {
    walk.on = true;
    walk.up = e.note;
    walk.type = e.alt;
    walk.upMinor = e.vel;
    walk.typeMinor = e.art;
    harmonize();
    return;
  }
  if (!trackOn[track]) return;
  float vel = float(e.vel) / 127.f;
  vel *= 1 + human * 0.12f * rng.b();
  int delay = human > 0 ? int(rng.f() * human * 5.f) : 0;
  if (e.kind == K_DRUM) {
    if (thin > 0 && track == OP_PERC && vel < thin) return;
    if (track == OP_PERC) vel *= thinGain;
    start(track, float(uint8_t(e.note)), uint8_t(e.note), clampf(vel, 0.03f, 1), false, delay);
    return;
  }
  if (!acmp || !(haveChord || chordHold)) return;
  auto one = [&](int kind, int note, int alt, int dl) {
    Sounding s;
    s.track = track;
    s.kind = kind;
    s.note = note;
    s.alt = alt;
    s.vel = vel;
    s.end = now + e.dur;
    s.born = now;
    s.art = e.art;
    sayRoot(s);
    int k = keyOf(track, s);
    s.key = k;
    bool scale = !harm.plain && parts[track].v[PT_SCALE] > 0.5f;
    k += int(parts[track].v[PT_OCTAVE]) * 12;
    float pitch = tune.pitch(k, scale);
    if (e.art & ART_TREMOLO) {
      addRepeat(track, k, pitch, vel, now + e.dur, false);
      return;
    }
    if (e.art & ART_GRACE) {
      float up = tune.pitch(keyOf(track,
                                  [&] {
                                    Sounding g = s;
                                    g.note++;
                                    return g;
                                  }()) +
                                int(parts[track].v[PT_OCTAVE]) * 12,
                            scale);
      uint32_t g = start(track, up, k, vel * 0.7f, false, dl);
      if (g)
        for (auto& q : snd)
          if (!q.id) {
            q = s;
            q.id = g;
            q.end = now + 34;
            q.kind = -1;
            break;
          }
      dl += int(0.055f * fs / BLK);
    }
    if (e.art & ART_LEGATO)
      for (auto& q : snd)
        if (q.id && q.track == track && q.kind >= 0)
          for (auto& v : voice)
            if (v.id == q.id && v.st == Voice::ON && fabsf(v.goal - pitch) < 3.6f) {
              v.goal = pitch;
              v.glide = 1.f - expf(-float(BLK) / fs * 5.f / 0.07f);
              log(track, v.key, 0, 0);
              v.key = k;
              log(track, k, (pitch - float(k)) * 100.f, vel);
              q.end = now + e.dur;
              q.note = s.note;
              q.alt = s.alt;
              q.kind = s.kind;
              q.key = s.key;
              return;
            }
    uint32_t id = start(track, pitch, k, clampf(vel, 0.03f, 1), false, delay + dl);
    if (!id) return;
    s.id = id;
    for (auto& q : snd)
      if (!q.id) {
        q = s;
        return;
      }
    stopId(id);
  };
  if (e.kind == K_STAB) {
    int v[8], c = chordKeys(track, v), mode = st()->tr[track].voicing, n = e.note ? e.note : c;
    if (!e.note && mode == int(VOIC_CLOSE)) n = harm.tones + 1;
    if (mode == VOIC_GUITAR && n > c) n = c;
    float gap = float(e.ms ? e.ms : 11) * 0.001f * fs / BLK;
    bool up = e.art & ART_UP;
    int from = up && n > 4 ? n - 4 : 0;  // le coup vers le haut ne prend que les cordes aiguës, la plus aiguë d'abord
    for (int i = from; i < n; i++) one(K_CHORD, i, 0, e.art & ART_STRUM ? int(float(up ? n - 1 - i : i) * gap) : 0);
  } else
    one(e.kind, e.note, e.alt, 0);
}
void Engine::fire(double a, double b) {
  Style* y = st();
  for (int t = 0; t < TRACKS; t++) {
    const Event* e = y->ev[section][t];
    int n = y->n[section][t];
    while (idx[t] < n && double(e[idx[t]].tick) < b) {
      if (double(e[idx[t]].tick) >= a - 1) play(t, e[idx[t]]);
      idx[t]++;
    }
  }
}
void Engine::advance(double dt) {
  int guard = 0;
  while (dt > 1e-9 && playing && guard++ < 8) {
    Style* y = st();
    double left = y->bar - barTick, s = dt < left ? dt : left, base = double(bar) * y->bar;
    fire(base + barTick, base + barTick + s);
    if (metro) {
      int b0 = beatOf(barTick, y->beatTicks), b1 = beatOf(barTick + s - 1e-6, y->beatTicks);
      if (b1 != b0 && b1 < y->beats) click(b1, false);
    }
    barTick += s;
    now += s;
    dt -= s;
    if (barTick >= y->bar - 1e-6) {
      nextBar();
      if (metro && playing) click(0, true);
    }
  }
  if (dt > 0 && !playing) now += dt;
}
void Engine::endNotes(bool all) {
  for (auto& q : snd)
    if (q.id && (all || now >= q.end)) {
      stopId(q.id);
      q.id = 0;
    }
}
void Engine::newChord(int root, int type) {
  baseRoot = root;
  baseType = type;
  harmonize();
}
/* Accord réel : celui des doigts, déplacé par la suite d'accords de l'intro ou de la fin s'il y en a une. */
void Engine::harmonize() {
  int avant = harm.pc;
  harm.set(tune, baseRoot, baseType, harmMode);
  if (walk.on && harmMode == HARM_WESTERN) {
    bool minor = harm.third() == 3;
    int up = minor ? walk.upMinor : walk.up, type = minor ? walk.typeMinor : walk.type;
    if (up || type) harm.set(tune, modi(baseRoot + up, 12), type ? type : baseType, harmMode);
  }
  if (harm.pc != avant) rootDue = true;
  revoice();
}
/* Comme un bassiste : la première note de basse après un changement d'accord énonce la fondamentale, même si la ligne écrite passait par la quinte. */
void Engine::sayRoot(Sounding& s) {
  if (!rootDue || s.track != OP_BASS || s.kind != K_ROOT) return;
  int d = modi(s.note, 7);
  s.note += (d >= 4 ? 7 : 0) - d;
  s.alt = 0;
  rootDue = false;
}
/* L'accord change pendant que des notes d'accompagnement sonnent : elles rejoignent la nouvelle harmonie au lieu de se couper. */
void Engine::revoice() {
  for (auto& q : snd) {
    if (!q.id || q.kind < K_ROOT || q.kind == K_TONIC) continue;
    bool fresh = now - q.born < 100;  // la note vient de partir sur l'ancien accord : la nouvelle la remplace net
    if (fresh || q.end - now >= 110) sayRoot(q);
    int k = keyOf(q.track, q);
    if (k == q.key) continue;
    if (!fresh && q.end - now < 110) {
      stopId(q.id);
      q.id = 0;
      continue;
    }
    bool scale = !harm.plain && parts[q.track].v[PT_SCALE] > 0.5f;
    int kk = k + int(parts[q.track].v[PT_OCTAVE]) * 12;
    stopId(q.id, fresh);
    q.id = start(q.track, tune.pitch(kk, scale), kk, q.vel * (fresh ? 1.f : 0.8f), false);
    q.key = k;
  }
  for (auto& r : rep)
    if (r.on && !r.fromKey) {
      r.on = false;
      stopId(r.id);
    }
}
void Engine::chordFromKeys() {
  Detected d = detectChord(down, 0, chordMode == 2 ? 128 : split);
  if (d.root < 0) {
    if (!chordHold) {
      haveChord = false;
      for (auto& q : snd)
        if (q.id) {
          stopId(q.id);
          q.id = 0;
        }
    }
    return;
  }
  if (chordMode == 2) {
    int n = 0;
    for (auto k : down) n += k;
    if (n < 3) return;
  }
  haveChord = true;
  chord = d;
  newChord(d.root, d.type);
}
void Engine::updateDrone() {
  for (auto& id : droneId) {
    stopId(id);
    id = 0;
  }
  if (!drone) return;
  int base = 48 + modi(tune.tonic - 48, 12);
  if (base > 55) base -= 12;
  int k[3] = {base - 12 + tune.deg[0], base + tune.deg[modi(droneDeg, 7)] - (tune.deg[modi(droneDeg, 7)] > 7 ? 12 : 0), base + tune.deg[0]};
  for (int i = 0; i < 3; i++) droneId[i] = start(OP_BACK, tune.pitch(k[i], true), k[i], droneVel * (i == 1 ? 0.75f : 1.f), false);
}

// =============================== métronome et fichiers importés ===============================
void Engine::click(int beat, bool first) {
  (void)beat;
  mHz = first ? 1760.f : 1175.f;
  mEnv = first ? 1.f : 0.7f;
  mPh = 0;
}
void Engine::songStop() {
  songOn = false;
  for (int p = OP_SONG; p < OP_PARTS; p++) stopPart(p, false);
  memset(songNote, 0, sizeof songNote);
}
void Engine::songStep(double sec) {
  double left = sec;
  int guard = 0;
  while (songOn && left > 0 && guard++ < 64) {
    double tps = double(songBpm) * double(songSpeed) * double(song->ppq) / 60.0, end = songTick + left * tps;
    bool tempo = false;
    while (songIdx < song->n && double(song->e[songIdx].tick) <= end) {
      const SongEvent& e = song->e[songIdx++];
      int part = OP_SONG + (e.ch & 15), hi = e.st & 0xF0;
      Part& p = parts[part];
      if (e.st == 0xFF) {
        double used = (double(e.tick) - songTick) / tps;
        left -= used > 0 ? used : 0;
        songTick = e.tick;
        uint32_t us = uint32_t(e.a) << 16 | uint32_t(e.b) << 8 | e.ch;
        if (us) songBpm = float(6e7 / us);
        tempo = true;
        break;
      }
      if (hi == 0x90 && e.b) {
        stopId(songNote[e.ch & 15][e.a & 127]);
        if (songMute >> (e.ch & 15) & 1) continue;
        bool dr = p.v[PT_ROUTE] < 2;
        int k = e.a + (dr ? 0 : songShift);
        songNote[e.ch & 15][e.a & 127] =
            start(part, dr ? float(k) : tune.pitch(k, p.v[PT_SCALE] > 0.5f) - float(tune.transpose), k, float(e.b) / 127.f, false);
      } else if (hi == 0x80 || hi == 0x90) {
        uint32_t& id = songNote[e.ch & 15][e.a & 127];
        if (p.sustain)
          for (auto& v : voice) {
            if (v.id == id && v.st == Voice::ON) v.pedal = true;
          }
        else
          stopId(id);
        id = 0;
      } else if (hi == 0xB0) {
        if (e.a == 7)
          p.v[PT_VOL] = powf(float(e.b) / 127.f, 1.5f);
        else if (e.a == 11)
          p.v[PT_EXPR] = powf(float(e.b) / 127.f, 1.5f);
        else if (e.a == 10)
          p.v[PT_PAN] = float(e.b) / 63.5f - 1;
        else if (e.a == 1)
          p.mod = float(e.b) / 127.f;
        else if (e.a == 64) {
          p.sustain = e.b >= 64;
          if (!p.sustain)
            for (auto& v : voice)
              if (v.part == part && v.pedal && v.st == Voice::ON) v.release();
        } else if (e.a == 123 || e.a == 120)
          stopPart(part, false);
      } else if (hi == 0xE0)
        p.bend = (float(e.a | e.b << 7) - 8192.f) / 8192.f * 2.f;
      else if (hi == 0xC0)
        p.prog = e.a | (e.b << 7);
    }
    if (!tempo) {
      songTick = end;
      left = 0;
    }
  }
  if (songOn && songIdx >= song->n && songTick > double(song->e[song->n - 1].tick) + song->ppq) songStop();
}

// =============================== commandes ===============================
void Engine::exec(const Cmd& c) {
  int i = int(c.a), j = int(c.b);
  auto okPart = i >= 0 && i < OP_PARTS, okCh = i >= 0 && i < OP_CHANNELS;
  switch (c.op) {
    case CMD_START:
      if (paused)
        suspend(false);
      else if (!playing)
        begin();
      break;
    case CMD_PAUSE: suspend(c.a > 0.5f); break;
    case CMD_STOP: halt(); break;
    case CMD_TOGGLE:
      if (playing || counting)
        halt();
      else
        begin();
      break;
    case CMD_SECTION: request(i); break;
    case CMD_SYNC:
      sync = c.a > 0.5f;
      if (sync && playing) halt();
      if (c.a > 0.5f) sync = true;
      break;
    case CMD_TEMPO: bpm = clampf(c.a, 20, 320); break;
    case CMD_STYLE:
      if (i >= 0 && i < STYLES && style[i]) {
        if (playing) {
          if (i != cur) wantStyle = i;
        } else {
          useStyle(i);
          setSection(mainSec, false);
        }
      }
      break;
    case CMD_AUTOFILL: autoFill = c.a > 0.5f; break;
    case CMD_ACMP:
      acmp = c.a > 0.5f;
      if (!acmp)
        for (auto& q : snd)
          if (q.id) {
            stopId(q.id);
            q.id = 0;
          }
      break;
    case CMD_TRACK:
      if (i >= 0 && i < TRACKS) {
        trackOn[i] = c.b > 0.5f;
        if (!trackOn[i])
          for (auto& q : snd)
            if (q.id && q.track == i) {
              stopId(q.id);
              q.id = 0;
            }
      }
      break;
    case CMD_ROOT:
      haveChord = true;
      newChord(modi(tune.tonic + tune.deg[modi(i, 7)], 12), CH_ROOT);
      break;
    case CMD_PERC_THIN:
      thin = c.a;
      thinGain = c.b;
      break;
    case CMD_CHART:
      chartMode = i;
      chartPos = 0;
      break;
    case CMD_DRONE:
      drone = c.a > 0.5f;
      droneDeg = j;
      if (c.c > 0) droneVel = c.c;
      updateDrone();
      break;
    case CMD_HARMONY:
      harmMode = i;
      newChord(baseRoot, baseType);
      break;
    case CMD_CHORD_MODE:
      chordMode = i;
      chordHold = c.b > 0.5f;
      if (!i) {
        haveChord = true;
        newChord(modi(tune.tonic + tune.deg[0], 12), CH_ROOT);
      }
      break;
    case CMD_METRO:
      metro = c.a > 0.5f;
      metroVol = c.b;
      metroTick = 0;
      if (metro && !playing) click(0, true);
      break;
    case CMD_COUNT_IN: countIn = i; break;
    case CMD_HUMAN: human = c.a; break;
    case CMD_METER:
      meterBeats = i > 0 ? i : 4;
      meterUnit = j > 0 ? j : 480;
      break;
    case CMD_KEY_DOWN: keyDown(i, c.b); break;
    case CMD_KEY_UP: keyUp(i); break;
    case CMD_ALL_OFF: allOff(); break;
    case CMD_SUSTAIN: sustain(c.a > 0.5f); break;
    case CMD_BEND:
      for (int k = OP_MAIN; k <= OP_LEFT; k++) parts[k].bend = c.a * float(bendRange);
      break;
    case CMD_MOD:
      for (int k = OP_MAIN; k <= OP_LEFT; k++) parts[k].mod = c.a;
      break;
    case CMD_SPLIT:
      split = i;
      splitOn = c.b > 0.5f;
      break;
    case CMD_PART_ON:
      if (i >= OP_MAIN && i <= OP_LEFT) {
        partOn[i - OP_MAIN] = c.b > 0.5f;
        if (c.b < 0.5f) stopPart(i, false);
      }
      break;
    case CMD_TRANSPOSE:
      tune.transpose = i;
      revoice();
      if (drone) updateDrone();
      break;
    case CMD_FIRDASH:
      firdash = c.a > 0.5f;
      firRate = c.b;
      break;
    case CMD_VEL:
      velCurve = clampf(c.a, 0.3f, 3);
      velFixed = c.b;
      break;
    case CMD_BEND_RANGE: bendRange = i; break;
    case CMD_PREVIEW:
      if (okPart) {
        if (j < 0) break;
        int id = int(start(i, i < 2 ? float(j) : tune.pitch(j, true), j, c.c, false));
        if (id && i >= 2)
          for (auto& q : snd)
            if (!q.id) {
              q = Sounding();
              q.id = uint32_t(id);
              q.track = i;
              q.kind = -1;
              q.end = now + double(c.d > 0 ? c.d : 0.5f) * double(bpm) * PPQ / 60.0;
              break;
            }
      }
      break;
    case CMD_A4:
      tune.a4 = clampf(c.a, 400, 480);
      if (drone) updateDrone();
      break;
    case CMD_CENTS:
      if (i >= 0 && i < 12) {
        tune.cents[i] = clampf(c.b, -100, 100);
        harm.set(tune, harm.pc, harm.type, harmMode);
        if (drone) updateDrone();
      }
      break;
    case CMD_SCALE_ON:
      tune.on = c.a > 0.5f;
      harm.set(tune, harm.pc, harm.type, harmMode);
      if (drone) updateDrone();
      break;
    case CMD_TONIC:
      tune.tonic = modi(i, 12);
      tune.ghammaz = j;
      if (chord.root < 0 || c.c > 0.5f)
        newChord(modi(tune.tonic + tune.deg[0], 12), CH_ROOT);
      else
        newChord(baseRoot, baseType);
      if (drone) updateDrone();
      break;
    case CMD_DEGREE:
      if (i >= 0 && i < 7) tune.deg[i] = j;
      break;
    case CMD_PART_PROG:
      if (okPart) {
        if (parts[i].prog != j) {
          stopPart(i, false);
          for (auto& r : rep)
            if (r.on && r.part == i) r.on = false;
        }
        parts[i].prog = j;
        if (drone && i == OP_BACK) updateDrone();
      }
      break;
    case CMD_PART_PARAM:
      if (okPart && j >= 0 && j < PT_COUNT) {
        if (j == PT_OCTAVE) stopPart(i, false);
        parts[i].v[j] = c.c;
        if (j == PT_ROUTE) parts[i].v[j] = clampf(c.c, 0, OP_CHANNELS - 1);
      }
      break;
    case CMD_CH_PARAM:
      if (okCh && j >= 0 && j < CH_COUNT) {
        Channel& h = ch[i];
        h.v[j] = c.c;
        if (j == CH_LOW) h.low.shelf(fs, 120, c.c, false);
        if (j == CH_MID) h.mid.peak(fs, 1100, 0.7f, c.c);
        if (j == CH_HIGH) h.high.shelf(fs, 5200, c.c, true);
      }
      break;
    case CMD_PROG_PARAM:
      if (i >= 0 && i < PROGS && progs[i] && j >= 0 && j < PG_COUNT) {
        progs[i]->p[j] = c.c;
        if (j >= PG_BAR1 && j <= PG_BAR9) progs[i]->makeBars();
      }
      break;
    case CMD_ROTARY:
      rotFast = c.a > 0.5f;
      for (auto& h : ch)
        if (h.rot) h.rot->fast = rotFast;
      break;
    case CMD_MASTER: master = clampf(c.a, 0, 1.5f); break;
    case CMD_REVERB:
      revType = i;
      revTime = c.b;
      revTone = c.c;
      revLevel = c.d;
      reverb.type(revType, revTime, revTone);
      break;
    case CMD_CHORUS:
      chorus.rate = c.a;
      chorus.depth = c.b;
      choLevel = c.c;
      break;
    case CMD_DELAY:
      dlyBeats = c.a;
      echo.fb = clampf(c.b, 0, 0.85f);
      dlyLevel = c.c;
      break;
    case CMD_MASTER_EQ: {
      static const float F[5] = {70, 240, 1000, 3600, 9500};
      if (i == 0 || i == 4)
        eq[i].shelf(fs, F[i], c.b, i == 4);
      else if (i > 0 && i < 4)
        eq[i].peak(fs, F[i], 0.8f, c.b);
    } break;
    case CMD_SONG_PLAY:
      if (song && song->n) {
        songOn = true;
        if (songIdx >= song->n) {
          songIdx = 0;
          songTick = 0;
        }
      }
      break;
    case CMD_SONG_STOP: songStop(); break;
    case CMD_SONG_SEEK:
      if (song) {
        bool was = songOn;
        songStop();
        songTick = c.a;
        songIdx = 0;
        while (songIdx < song->n && double(song->e[songIdx].tick) < songTick) {
          const SongEvent& e = song->e[songIdx++];
          if (e.st == 0xFF) {
            uint32_t us = uint32_t(e.a) << 16 | uint32_t(e.b) << 8 | e.ch;
            if (us) songBpm = float(6e7 / us);
          } else if ((e.st & 0xF0) == 0xC0)
            parts[OP_SONG + (e.ch & 15)].prog = e.a | e.b << 7;
        }
        songOn = was;
      }
      break;
    case CMD_SONG_SPEED: songSpeed = clampf(c.a, 0.25f, 3); break;
    case CMD_SONG_SHIFT:
      songShift = i;
      for (int p = OP_SONG; p < OP_PARTS; p++) stopPart(p, false);
      break;
    case CMD_SONG_MUTE:
      if (c.b > 0.5f)
        songMute |= uint16_t(1 << (i & 15));
      else
        songMute &= uint16_t(~(1 << (i & 15)));
      if (c.b > 0.5f) stopPart(OP_SONG + (i & 15), false);
      break;
    case CMD_AUDIO_PLAY:
      audioOn = audio != nullptr;
      if (audio && audioPos >= audio->n - 2) audioPos = 0;
      break;
    case CMD_AUDIO_STOP: audioOn = false; break;
    case CMD_AUDIO_SEEK:
      if (audio) audioPos = clampf(c.a, 0, float(audio->n) / audio->rate - 0.01f) * audio->rate;
      break;
    case CMD_AUDIO_GAIN: audioGain = c.a; break;
    case CMD_AUDIO_LOOP:
      audioA = c.a;
      audioB = c.b;
      break;
    case CMD_REC: recOn = c.a > 0.5f; break;
    case CMD_TAPE: tapeOn = c.a > 0.5f && tape; break;
    case C_PROGRAM:
      if (i >= 0 && i < PROGS) {
        Program* o = progs[i];
        for (auto& v : voice)
          if (v.g == o && v.st != Voice::FREE) v.st = Voice::FREE;
        progs[i] = (Program*)c.p;
        dirtyTrash(T_PROGRAM, o);
        if (drone && parts[OP_BACK].prog == i) updateDrone();
      }
      break;
    case C_STYLE:
      if (i >= 0 && i < STYLES) {
        Style* o = style[i];
        style[i] = (Style*)c.p;
        dirtyTrash(T_STYLE, o);
        if (i == cur && style[i]) {
          if (playing) {
            double keep = fmod(barTick, double(style[i]->bar));
            int s = section;
            barTick = keep;
            setSection(s, true);
          } else
            setSection(mainSec, false);
        }
      }
      break;
    case C_SETUP:
      if (i >= 0 && i < STYLES) {
        Setup* o = setup[i];
        setup[i] = (Setup*)c.p;
        dirtyTrash(T_SETUP, o);
      }
      break;
    case C_CHART_DATA:
      dirtyTrash(T_CHART, chart);
      chart = (Chart*)c.p;
      chartPos = 0;
      break;
    case C_SONG_DATA:
      songStop();
      dirtyTrash(T_SONG, song);
      song = (Song*)c.p;
      songIdx = 0;
      songTick = 0;
      songBpm = 120;
      songMute = 0;
      break;
    case C_AUDIO_DATA:
      audioOn = false;
      dirtyTrash(T_AUDIO, audio);
      audio = (Audio*)c.p;
      audioPos = 0;
      break;
    default: break;
  }
}
void Engine::midi(const uint8_t* b, int n) {
  for (int i = 0; i < n;) {
    uint8_t s = b[i];
    if (s < 0x80) {
      i++;
      continue;
    }
    int hi = s & 0xF0;
    if (s >= 0xF0) {
      if (s == 0xFA) post(CMD_START);
      if (s == 0xFC) post(CMD_STOP);
      i++;
      while (i < n && b[i] < 0x80) i++;
      continue;
    }
    int need = hi == 0xC0 || hi == 0xD0 ? 1 : 2;
    if (i + need >= n + 0 && i + need > n - 1) break;
    int x = b[i + 1], y = need > 1 ? b[i + 2] : 0;
    i += 1 + need;
    if (hi == 0x90 && y)
      post(CMD_KEY_DOWN, float(x), float(y) / 127.f);
    else if (hi == 0x80 || hi == 0x90)
      post(CMD_KEY_UP, float(x));
    else if (hi == 0xE0)
      post(CMD_BEND, (float(x | y << 7) - 8192.f) / 8192.f);
    else if (hi == 0xB0) {
      if (x == 1)
        post(CMD_MOD, float(y) / 127.f);
      else if (x == 64)
        post(CMD_SUSTAIN, y >= 64);
      else if (x == 7)
        post(CMD_MASTER, float(y) / 127.f);
      else if (x == 120 || x == 123)
        post(CMD_ALL_OFF);
    }
  }
}

// =============================== rendu ===============================
void Engine::step(float* outL, float* outR) {
  double sec = double(BLK) / fs, dt = double(bpm) * PPQ / 60.0 * sec;
  clock++;
  if (chordWait > 0 && --chordWait == 0) {
    chordFromKeys();
    if (startWait && sync && !playing) begin();
    startWait = false;
  }
  if (counting > 0) {
    double unit = st() ? st()->beatTicks : 480;
    int total = countIn * (st() ? st()->beats : 4), b0 = total - counting;
    if (countTick == 0) click(b0, b0 % (st() ? st()->beats : 4) == 0);
    countTick += dt;
    now += dt;
    if (countTick >= unit) {
      countTick = 0;
      if (--counting == 0) {
        int keep = countIn;
        countIn = 0;
        begin();
        countIn = keep;
      }
    }
  } else if (playing && !paused)
    advance(dt);
  else if (paused)
    now += dt;
  else {
    now += dt;
    if (metro) {
      double u = meterUnit;
      int b0 = beatOf(metroTick, int(u));
      metroTick += dt;
      int b1 = beatOf(metroTick, int(u));
      if (b1 != b0) click(b1, b1 % meterBeats == 0);
      if (metroTick > u * meterBeats * 4096) metroTick = 0;
    }
  }
  runRepeats(now);
  endNotes(false);
  if (songOn) songStep(sec);
  seconds += sec;
  bool solo = false;
  for (auto& c : ch) {
    memset(c.L, 0, sizeof c.L);
    memset(c.R, 0, sizeof c.R);
    c.active = false;
    solo |= c.v[CH_SOLO] > 0.5f;
  }
  int alive = 0;
  for (auto& v : voice)
    if (v.st != Voice::FREE) {
      Channel& c = ch[int(parts[v.part].v[PT_ROUTE])];
      c.active = true;
      v.render(parts[v.part], fs, c.L, c.R, rng);
      alive++;
    }
  alignas(16) float mL[BLK] = {}, mR[BLK] = {}, rL[BLK] = {}, rR[BLK] = {}, cL[BLK] = {}, cR[BLK] = {}, dL[BLK] = {}, dR[BLK] = {};
  for (int i = 0; i < OP_CHANNELS; i++) {
    Channel& c = ch[i];
    bool rot = c.rot && c.v[CH_ROTARY] > 0.5f;
    if (!c.active && c.peak < 1e-6f && !rot) {
      c.peak = 0;
      continue;
    }
    if (c.v[CH_DRIVE] > 0.01f) {
      float k = 1 + c.v[CH_DRIVE] * 9, g = 1 / (1 + c.v[CH_DRIVE] * 2.2f);
      for (int s = 0; s < BLK; s++) {
        float a = c.L[s] * k, b = c.R[s] * k;
        c.L[s] = a / (1 + fabsf(a)) * g * 1.6f;
        c.R[s] = b / (1 + fabsf(b)) * g * 1.6f;
      }
    }
    if (rot) c.rot->run(c.L, c.R, BLK);
    for (Biquad* q : {&c.low, &c.mid, &c.high})
      if (q->on) {
        q->run(c.L, BLK, 0);
        q->run(c.R, BLK, 1);
      }
    bool mute = c.v[CH_MUTE] > 0.5f || (solo && c.v[CH_SOLO] < 0.5f);
    float g = mute ? 0 : c.v[CH_VOL] * c.v[CH_VOL] * 1.4f, p = clampf(c.v[CH_PAN], -1, 1), GL = g * (p > 0 ? 1 - p : 1),
          GR = g * (p < 0 ? 1 + p : 1), lk = (GL - c.gl) / BLK, rk = (GR - c.gr) / BLK, pk = 0;
    float sr = c.v[CH_REV], sc = c.v[CH_CHO], sd = c.v[CH_DLY];
    for (int s = 0; s < BLK; s++) {
      float a = c.L[s] * (c.gl += lk), b = c.R[s] * (c.gr += rk);
      mL[s] += a;
      mR[s] += b;
      rL[s] += a * sr;
      rR[s] += b * sr;
      cL[s] += a * sc;
      cR[s] += b * sc;
      dL[s] += a * sd;
      dR[s] += b * sd;
      float m = fabsf(a) > fabsf(b) ? fabsf(a) : fabsf(b);
      if (m > pk) pk = m;
    }
    c.gl = GL;
    c.gr = GR;
    c.peak = pk > c.peak ? pk : c.peak * 0.9972f;
  }
  if (audioOn && audio) {
    double inc = double(audio->rate) / fs;
    for (int s = 0; s < BLK; s++) {
      int k = int(audioPos);
      if (k + 1 >= audio->n) {
        audioOn = false;
        break;
      }
      float t = float(audioPos - k);
      const int16_t* q = audio->d + k * 2;
      mL[s] += (float(q[0]) + float(q[2] - q[0]) * t) * audioGain / 32768.f;
      mR[s] += (float(q[1]) + float(q[3] - q[1]) * t) * audioGain / 32768.f;
      audioPos += inc;
      if (audioB > audioA + 0.05f && audioPos >= double(audioB) * audio->rate) audioPos = double(audioA) * audio->rate;
    }
  }
  float xL[BLK] = {}, xR[BLK] = {};
  chorus.run(cL, cR, xL, xR, BLK);
  for (int s = 0; s < BLK; s++) {
    mL[s] += xL[s] * choLevel;
    mR[s] += xR[s] * choLevel;
    rL[s] += xL[s] * choLevel * 0.25f;
    rR[s] += xR[s] * choLevel * 0.25f;
  }
  memset(xL, 0, sizeof xL);
  memset(xR, 0, sizeof xR);
  echo.time = dlyBeats * 60.f / bpm;
  while (echo.time > 2.f) echo.time *= 0.5f;
  echo.run(dL, dR, xL, xR, BLK);
  for (int s = 0; s < BLK; s++) {
    mL[s] += xL[s] * dlyLevel;
    mR[s] += xR[s] * dlyLevel;
    rL[s] += xL[s] * dlyLevel * 0.2f;
    rR[s] += xR[s] * dlyLevel * 0.2f;
  }
  memset(xL, 0, sizeof xL);
  memset(xR, 0, sizeof xR);
  reverb.run(rL, rR, xL, xR, BLK);
  for (int s = 0; s < BLK; s++) {
    mL[s] += xL[s] * revLevel;
    mR[s] += xR[s] * revLevel;
  }
  if (mEnv > 1e-3f)
    for (int s = 0; s < BLK; s++) {
      mPh += mHz / fs;
      if (mPh > 1) mPh -= 1;
      float y = sinf(mPh * 2 * PI) * mEnv * metroVol * 0.5f;
      mEnv *= 1 - 0.0011f * 48000.f / fs;
      mL[s] += y;
      mR[s] += y;
    }
  for (auto& q : eq)
    if (q.on) {
      q.run(mL, BLK, 0);
      q.run(mR, BLK, 1);
    }
  float gk = (master - mg) / BLK;
  for (int s = 0; s < BLK; s++) {
    mg += gk;
    mL[s] *= mg;
    mR[s] *= mg;
  }
  limiter.run(mL, mR, BLK);
  if (tapeOn) {
    uint32_t w = tapeW.load(std::memory_order_relaxed);
    if (w - tapeR.load(std::memory_order_acquire) + BLK <= tapeN) {
      for (int s = 0; s < BLK; s++) {
        uint32_t k = ((w + uint32_t(s)) % tapeN) * 2;
        tape[k] = int16_t(clampf(mL[s], -1, 1) * 32767.f);
        tape[k + 1] = int16_t(clampf(mR[s], -1, 1) * 32767.f);
      }
      tapeW.store(w + BLK, std::memory_order_release);
    }
  }
  float pl = 0, pr = 0;
  for (int s = 0; s < BLK; s++) {
    outL[s] = mL[s];
    outR[s] = mR[s];
    pl = fabsf(mL[s]) > pl ? fabsf(mL[s]) : pl;
    pr = fabsf(mR[s]) > pr ? fabsf(mR[s]) : pr;
  }
  state[ST_PEAK_L] = pl > state[ST_PEAK_L] ? pl : state[ST_PEAK_L] * 0.996f;
  state[ST_PEAK_R] = pr > state[ST_PEAK_R] ? pr : state[ST_PEAK_R] * 0.996f;
  state[ST_REDUCTION] = limiter.red;
  state[ST_VOICES] = float(alive);
}
int Engine::tapeDrain(int16_t* out, int max) {
  uint32_t r = tapeR.load(std::memory_order_relaxed), n = tapeW.load(std::memory_order_acquire) - r;
  if (n > uint32_t(max)) n = uint32_t(max);
  for (uint32_t i = 0; i < n; i++) {
    uint32_t k = ((r + i) % tapeN) * 2;
    out[i * 2] = tape[k];
    out[i * 2 + 1] = tape[k + 1];
  }
  tapeR.store(r + n, std::memory_order_release);
  return int(n);
}
void Engine::render(float* l, float* r, int n) {
  Cmd c;
  while (cmds.pop(c)) exec(c);
  int i = 0;
  while (i < n && restN > 0) {
    l[i] = restL[BLK - restN];
    r[i] = restR[BLK - restN];
    restN--;
    i++;
  }
  for (; i + BLK <= n; i += BLK) step(l + i, r + i);
  if (i < n) {
    step(restL, restR);
    int k = n - i;
    memcpy(l + i, restL, sizeof(float) * size_t(k));
    memcpy(r + i, restR, sizeof(float) * size_t(k));
    restN = BLK - k;
  }  // taille inhabituelle : le reste du bloc attend l'appel suivant
  publish();
}
void Engine::publish() {
  Style* y = st();
  float* s = state;
  s[ST_PLAYING] = playing;
  s[ST_PAUSED] = paused;
  s[ST_SECTION] = float(section);
  s[ST_NEXT] = float(pending >= 0 ? pending : afterFill);
  if (!playing && introArmed >= 0) s[ST_NEXT] = float(introArmed);
  s[ST_ARMED] = float(introArmed);
  s[ST_BAR] = float(bar);
  s[ST_BEAT] = y ? float(barTick / y->beatTicks) : 0;
  s[ST_BEATS] = y ? float(y->beats) : 4;
  s[ST_BPM] = bpm;
  s[ST_ROOT] = float(harm.pc);
  s[ST_CHORD] = haveChord ? float(harm.type) : 0;
  s[ST_SYNC] = sync;
  s[ST_BARS] = y ? float(y->bars[section]) : 0;
  s[ST_STYLE] = float(cur);
  s[ST_DEGREE] = float(harm.R);
  s[ST_BASS] = float(chord.bass);
  s[ST_COUNTING] = float(counting);
  s[ST_SONG_ON] = songOn;
  s[ST_SONG_TICK] = float(songTick);
  s[ST_SONG_BPM] = songBpm;
  s[ST_AUDIO_ON] = audioOn;
  s[ST_AUDIO_POS] = audio ? float(audioPos / audio->rate) : 0;
  s[ST_TIME] = float(seconds);
  s[ST_CHART_POS] = float(chartPos);
  for (int w = 0; w < 6; w++) {
    uint32_t m = 0;
    for (int k = 0; k < 24; k++)
      if (w * 24 + k < 128 && down[w * 24 + k]) m |= 1u << k;
    s[ST_KEYS + w] = float(m);
  }
  for (int i = 0; i < OP_CHANNELS; i++) s[ST_CH + i] = ch[i].peak;
}
}  // namespace orgue

// =============================== API C ===============================
using namespace orgue;
namespace orgue {
int programsFromSf2(const uint8_t*, int, Program**, int, char*, int);
}
struct OrgueEngine {
  Engine e;
  explicit OrgueEngine(float sr) : e(sr) {}
};
extern "C" {
OrgueEngine* orgue_new(float sr) { return new (std::nothrow) OrgueEngine(sr); }
void orgue_free(OrgueEngine* o) { delete o; }
void orgue_render(OrgueEngine* o, float* l, float* r, int n) { o->e.render(l, r, n); }
void orgue_cmd(OrgueEngine* o, int op, float a, float b, float c, float d) {
  if (op < C_PROGRAM) o->e.post(op, a, b, c, d);
}
void orgue_midi(OrgueEngine* o, const uint8_t* b, int n) { o->e.midi(b, n); }
int orgue_load_pack(OrgueEngine* o, int prog, const uint8_t* d, int size) {
  o->e.collect();
  if (prog < 0 || prog >= PROGS) return -1;
  Program* g = programFromPack(d, size);
  if (!g) return -2;
  return o->e.post(C_PROGRAM, float(prog), 0, 0, 0, g) ? 0 : (delete g, -3);
}
int orgue_adopt_pack(OrgueEngine* o, int prog, uint8_t* d, int size, const float* params) {
  o->e.collect();
  if (prog < 0 || prog >= PROGS) {
    free(d);
    return -1;
  }
  Program* g = programAdopt(d, size);
  if (!g) return -2;
  if (params) {
    memcpy(g->p, params, sizeof g->p);
    g->makeBars();
  }
  return o->e.post(C_PROGRAM, float(prog), 0, 0, 0, g) ? 0 : (delete g, -3);
}
int orgue_expand_pack(const uint8_t* d, int size, uint8_t** out, int* n) { return expandPack(d, size, out, n); }
void orgue_release(void* p) { free(p); }
int orgue_make_synth(OrgueEngine* o, int prog, const float* p) {
  o->e.collect();
  if (prog < 0 || prog >= PROGS) return -1;
  Program* g = new (std::nothrow) Program();
  if (!g) return -2;
  memcpy(g->p, p, sizeof g->p);
  g->makeBars();
  return o->e.post(C_PROGRAM, float(prog), 0, 0, 0, g) ? 0 : (delete g, -3);
}
int orgue_unload(OrgueEngine* o, int prog) {
  o->e.collect();
  return o->e.post(C_PROGRAM, float(prog)) ? 0 : -1;
}
int orgue_load_style(OrgueEngine* o, int slot, const uint8_t* d, int size) {
  o->e.collect();
  if (slot < 0 || slot >= STYLES) return -1;
  Style* s = styleFrom(d, size);
  if (!s) return -2;
  return o->e.post(C_STYLE, float(slot), 0, 0, 0, s) ? 0 : (delete s, -3);
}
int orgue_load_setup(OrgueEngine* o, int slot, const float* v, int n) {
  o->e.collect();
  if (slot < 0 || slot >= STYLES || n < 0) return -1;
  Setup* s = new (std::nothrow) Setup();
  if (!s) return -2;
  s->c = (Cmd*)calloc(size_t(n) + 1, sizeof(Cmd));
  if (!s->c) {
    delete s;
    return -2;
  }
  for (int i = 0; i < n; i++) s->c[i] = {int(v[i * 5]), v[i * 5 + 1], v[i * 5 + 2], v[i * 5 + 3], v[i * 5 + 4], nullptr};
  s->n = n;
  return o->e.post(C_SETUP, float(slot), 0, 0, 0, s) ? 0 : (delete s, -3);
}
int orgue_load_chart(OrgueEngine* o, const uint8_t* b, int n) {
  o->e.collect();
  Chart* c = new (std::nothrow) Chart();
  if (!c) return -1;
  c->b = (ChartBar*)malloc(size_t(n) * 4 + 4);
  if (!c->b) {
    delete c;
    return -1;
  }
  memcpy(c->b, b, size_t(n) * 4);
  c->n = n;
  return o->e.post(C_CHART_DATA, 0, 0, 0, 0, c) ? 0 : (delete c, -3);
}
int orgue_load_song(OrgueEngine* o, const uint8_t* d, int size) {
  o->e.collect();
  struct H {
    char m[4];
    uint32_t n;
    float ppq;
  } h;
  if (size < 12) return -1;
  memcpy(&h, d, 12);
  if (memcmp(h.m, "OSG1", 4) || h.n == 0 || size_t(size) < 12 + size_t(h.n) * 8) return -2;
  Song* s = new (std::nothrow) Song();
  if (!s) return -3;
  s->e = (SongEvent*)malloc(size_t(h.n) * 8);
  if (!s->e) {
    delete s;
    return -3;
  }
  memcpy(s->e, d + 12, size_t(h.n) * 8);
  s->n = int(h.n);
  s->ppq = h.ppq;
  return o->e.post(C_SONG_DATA, 0, 0, 0, 0, s) ? 0 : (delete s, -4);
}
int orgue_load_audio(OrgueEngine* o, const int16_t* p, int n, float rate) {
  o->e.collect();
  if (n <= 0) return o->e.post(C_AUDIO_DATA) ? 0 : -1;
  Audio* a = new (std::nothrow) Audio();
  if (!a) return -1;
  a->d = (int16_t*)malloc(size_t(n) * 4 + 16);
  if (!a->d) {
    delete a;
    return -2;
  }
  memcpy(a->d, p, size_t(n) * 4);
  a->n = n;
  a->rate = rate;
  return o->e.post(C_AUDIO_DATA, 0, 0, 0, 0, a) ? 0 : (delete a, -3);
}
int orgue_load_sf2(OrgueEngine* o, int first, int max, const uint8_t* d, int size, char* names, int ns) {
  o->e.collect();
  if (first < 0 || first >= PROGS) return -1;
  if (max > PROGS - first) max = PROGS - first;
  Program** g = (Program**)calloc(size_t(max), sizeof(Program*));
  if (!g) return -2;
  int n = programsFromSf2(d, size, g, max, names, ns);
  for (int i = 0; i < n; i++)
    if (!o->e.post(C_PROGRAM, float(first + i), 0, 0, 0, g[i])) delete g[i];
  free(g);
  return n;
}
const float* orgue_state(OrgueEngine* o) { return o->e.state; }
int orgue_tape_drain(OrgueEngine* o, int16_t* out, int max) { return o->e.tapeDrain(out, max); }
int orgue_rec_drain(OrgueEngine* o, float* out, int max) {
  int n = 0;
  RecEvent r;
  while (n < max && o->e.rec.pop(r)) {
    memcpy(out + n * 6, &r, sizeof r);
    n++;
  }
  return n;
}
}
