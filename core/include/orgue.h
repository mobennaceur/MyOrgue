/* MyOrgue : moteur audio, accordage et arrangeur. API C commune à l'application iPhone (Swift) et au Web (WebAssembly).
   Le moteur ne connaît ni l'écran ni le système : il reçoit des commandes, rend du son et publie son état. */
#pragma once
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif

typedef struct OrgueEngine OrgueEngine;

/* Pistes : 0 à 9 = accompagnement, 10 à 13 = clavier, 14 à 29 = seize canaux d'un fichier MIDI. */
enum {
  OP_DRUMS,
  OP_PERC,
  OP_BASS,
  OP_OUD,
  OP_STRINGS,
  OP_PADS,
  OP_LEAD,
  OP_CHORDS,
  OP_PIANO,
  OP_BACK,
  OP_MAIN,
  OP_DUAL,
  OP_LAYER,
  OP_LEFT,
  OP_CHANNELS,
  OP_SONG = 14,
  OP_PARTS = 30
};
/* Sections d'un style. Les nouvelles sont ajoutées à la fin : les morceaux enregistrés gardent leurs numéros. */
enum {
  SEC_INTRO,
  SEC_A,
  SEC_B,
  SEC_C,
  SEC_D,
  SEC_FILL_A,
  SEC_FILL_B,
  SEC_FILL_C,
  SEC_FILL_D,
  SEC_BREAK,
  SEC_ENDING,
  SEC_INTRO2,
  SEC_INTRO3,
  SEC_ENDING2,
  SEC_ENDING3,
  SEC_COUNT
};

enum OrgueCmd {
  /* transport et style */
  CMD_START = 1,
  CMD_STOP,
  CMD_TOGGLE,
  CMD_SECTION,
  CMD_SYNC,
  CMD_TEMPO,
  CMD_STYLE,
  CMD_AUTOFILL,
  CMD_ACMP,
  CMD_TRACK,
  CMD_ROOT,
  CMD_PERC_THIN,
  CMD_CHART,
  CMD_DRONE,
  CMD_HARMONY,
  CMD_CHORD_MODE,
  CMD_METRO,
  CMD_COUNT_IN,
  CMD_HUMAN,
  CMD_METER,
  CMD_PAUSE /* 1 : suspend l'accompagnement à l'endroit exact ; 0 : reprend */,
  /* jeu */
  CMD_KEY_DOWN = 30,
  CMD_KEY_UP,
  CMD_ALL_OFF,
  CMD_SUSTAIN,
  CMD_BEND,
  CMD_MOD,
  CMD_SPLIT,
  CMD_PART_ON,
  CMD_TRANSPOSE,
  CMD_FIRDASH,
  CMD_VEL,
  CMD_BEND_RANGE,
  CMD_PREVIEW,
  /* accordage */
  CMD_A4 = 50,
  CMD_CENTS,
  CMD_SCALE_ON,
  CMD_TONIC,
  CMD_DEGREE,
  /* sons, pistes, effets */
  CMD_PART_PROG = 60,
  CMD_PART_PARAM,
  CMD_CH_PARAM,
  CMD_PROG_PARAM,
  CMD_ROTARY,
  CMD_MASTER = 70,
  CMD_REVERB,
  CMD_CHORUS,
  CMD_DELAY,
  CMD_MASTER_EQ,
  /* fichier MIDI et fichier audio */
  CMD_SONG_PLAY = 80,
  CMD_SONG_STOP,
  CMD_SONG_SEEK,
  CMD_SONG_SPEED,
  CMD_SONG_SHIFT,
  CMD_SONG_MUTE,
  CMD_AUDIO_PLAY = 90,
  CMD_AUDIO_STOP,
  CMD_AUDIO_SEEK,
  CMD_AUDIO_GAIN,
  CMD_AUDIO_LOOP,
  CMD_REC = 100,
  CMD_TAPE
};
enum PartParam {
  PT_OCTAVE,
  PT_ATTACK,
  PT_RELEASE,
  PT_CUTOFF,
  PT_RESO,
  PT_DETUNE,
  PT_MONO,
  PT_GLIDE,
  PT_VIB,
  PT_SCALE,
  PT_VOL,
  PT_PAN,
  PT_ROUTE,
  PT_EXPR,
  PT_COUNT
};
enum ChParam { CH_VOL, CH_PAN, CH_MUTE, CH_SOLO, CH_LOW, CH_MID, CH_HIGH, CH_REV, CH_CHO, CH_DLY, CH_ROTARY, CH_DRIVE, CH_COUNT };
enum ProgParam {
  PG_GAIN,
  PG_ATTACK,
  PG_DECAY,
  PG_SUSTAIN,
  PG_RELEASE,
  PG_CUTOFF,
  PG_RESO,
  PG_KEYTRACK,
  PG_VEL_CUT,
  PG_ENV_CUT,
  PG_FATTACK,
  PG_FDECAY,
  PG_FSUSTAIN,
  PG_VEL,
  PG_VIB_RATE,
  PG_VIB_DEPTH,
  PG_VIB_DELAY,
  PG_VIB_FADE,
  PG_MONO,
  PG_GLIDE,
  PG_SCOOP,
  PG_SCOOP_T,
  PG_W1,
  PG_S1,
  PG_L1,
  PG_W2,
  PG_S2,
  PG_D2,
  PG_L2,
  PG_W3,
  PG_S3,
  PG_D3,
  PG_L3,
  PG_NOISE,
  PG_NOISE_F,
  PG_UNI,
  PG_UNI_DET,
  PG_UNI_WIDTH,
  PG_FM,
  PG_FM_DECAY,
  PG_CLICK,
  PG_PERC,
  PG_PERC_H,
  PG_PERC_T,
  PG_TREM_R,
  PG_TREM_D,
  PG_PLUCK,
  PG_TYPE,
  PG_BAR1,
  PG_BAR2,
  PG_BAR3,
  PG_BAR4,
  PG_BAR5,
  PG_BAR6,
  PG_BAR7,
  PG_BAR8,
  PG_BAR9,
  PG_REED,
  PG_POLES,
  PG_SPARE1,
  PG_SPARE2,
  PG_SPARE3,
  PG_SPARE4,
  PG_SPARE5,
  PG_COUNT = 64
};

/* État publié (tableau de float). */
enum OrgueState {
  ST_PLAYING,
  ST_SECTION,
  ST_NEXT,
  ST_BAR,
  ST_BEAT,
  ST_BEATS,
  ST_BPM,
  ST_ROOT,
  ST_CHORD,
  ST_VOICES,
  ST_SYNC,
  ST_PEAK_L,
  ST_PEAK_R,
  ST_REDUCTION,
  ST_SONG_ON,
  ST_SONG_TICK,
  ST_AUDIO_ON,
  ST_AUDIO_POS,
  ST_TIME,
  ST_CHART_POS,
  ST_BARS,
  ST_STYLE,
  ST_DEGREE,
  ST_BASS,
  ST_COUNTING,
  ST_SONG_BPM,
  ST_PAUSED,
  ST_ARMED /* introduction prête à partir, ou -1 */,
  ST_KEYS = 28 /* 4 mots de 24 bits : touches enfoncées */,
  ST_CH = 34 /* crête des 14 pistes */,
  ST_COUNT = 64
};

OrgueEngine* orgue_new(float sample_rate);
void orgue_free(OrgueEngine*);
/* Rend n images stéréo. À appeler depuis le fil audio. */
void orgue_render(OrgueEngine*, float* left, float* right, int n);
/* Dépose une commande ; elle est exécutée au début du prochain rendu. Utilisable depuis n'importe quel fil. */
void orgue_cmd(OrgueEngine*, int op, float a, float b, float c, float d);
/* Octets MIDI 1.0 bruts d'un clavier externe. */
void orgue_midi(OrgueEngine*, const uint8_t* bytes, int n);

/* Chargements : les octets sont copiés ou décodés ici, hors du fil audio, puis confiés au moteur. Retour : 0 si tout va bien. */
int orgue_load_pack(OrgueEngine*, int prog, const uint8_t* data, int size);
/* Variante sans copie : data vient de orgue_expand_pack ou de malloc et appartient désormais au moteur ; params : PG_COUNT réglages du son,
 * ou nul. */
int orgue_adopt_pack(OrgueEngine*, int prog, uint8_t* data, int size, const float* params);
/* Décompresse une banque .obk sans moteur (fil de travail). *out est à libérer avec orgue_release. */
int orgue_expand_pack(const uint8_t* data, int size, uint8_t** out, int* out_size);
void orgue_release(void*);
int orgue_make_synth(OrgueEngine*, int prog, const float* params);
int orgue_unload(OrgueEngine*, int prog);
int orgue_load_style(OrgueEngine*, int slot, const uint8_t* data, int size);
/* Réglages appliqués au moment où le style prend la main : n groupes de cinq nombres {commande, a, b, c, d}. */
int orgue_load_setup(OrgueEngine*, int slot, const float* commands, int n);
int orgue_load_chart(OrgueEngine*, const uint8_t* bars, int count);
int orgue_load_song(OrgueEngine*, const uint8_t* data, int size);
int orgue_load_audio(OrgueEngine*, const int16_t* pcm, int frames, float rate);
/* SoundFont de l'utilisateur : chaque preset devient un programme à partir de first. Retour : nombre de presets, ou négatif. */
int orgue_load_sf2(OrgueEngine*, int first, int max, const uint8_t* data, int size, char* names, int names_size);

const float* orgue_state(OrgueEngine*);
/* Notes jouées depuis le dernier appel, pour l'enregistrement MIDI : {temps en s, tic, piste, touche, cents, vélocité} ; vélocité nulle =
 * fin de note. */
int orgue_rec_drain(OrgueEngine*, float* out, int max_events);
/* Son enregistré depuis CMD_TAPE 1 : images stéréo 16 bits entrelacées. La réserve dure quatre secondes, à vider régulièrement. */
int orgue_tape_drain(OrgueEngine*, int16_t* out, int max_frames);
#ifdef __cplusplus
}
#endif
