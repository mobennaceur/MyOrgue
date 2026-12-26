// Version Web : allocation, démarrage et appels sans bibliothèque système.
#include "../include/orgue.h"
#include <cstdlib>
#include <new>
void* operator new(std::size_t n) {
  void* p = std::malloc(n ? n : 1);
  if (!p) __builtin_trap();
  return p;
}
void* operator new[](std::size_t n) { return operator new(n); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return std::malloc(n ? n : 1); }
void* operator new[](std::size_t n, const std::nothrow_t&) noexcept { return std::malloc(n ? n : 1); }
void* operator new(std::size_t n, std::align_val_t a) {
  void* p = std::aligned_alloc(std::size_t(a), (n + std::size_t(a) - 1) / std::size_t(a) * std::size_t(a));
  if (!p) __builtin_trap();
  return p;
}
void* operator new(std::size_t n, std::align_val_t a, const std::nothrow_t&) noexcept {
  return std::aligned_alloc(std::size_t(a), (n + std::size_t(a) - 1) / std::size_t(a) * std::size_t(a));
}
void operator delete(void* p) noexcept { std::free(p); }
void operator delete[](void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }
void operator delete[](void* p, std::size_t) noexcept { std::free(p); }
void operator delete(void* p, std::align_val_t) noexcept { std::free(p); }
void operator delete(void* p, std::size_t, std::align_val_t) noexcept { std::free(p); }
extern "C" {
__attribute__((export_name("alloc"))) void* w_alloc(int n) { return std::malloc(size_t(n)); }
__attribute__((export_name("release"))) void w_free(void* p) { std::free(p); }
__attribute__((export_name("create"))) OrgueEngine* w_new(float sr) { return orgue_new(sr); }
__attribute__((export_name("render"))) void w_render(OrgueEngine* e, float* l, float* r, int n) { orgue_render(e, l, r, n); }
__attribute__((export_name("cmd"))) void w_cmd(OrgueEngine* e, int op, float a, float b, float c, float d) { orgue_cmd(e, op, a, b, c, d); }
__attribute__((export_name("midi"))) void w_midi(OrgueEngine* e, const uint8_t* b, int n) { orgue_midi(e, b, n); }
__attribute__((export_name("pack"))) int w_pack(OrgueEngine* e, int prog, uint8_t* d, int n, const float* p) {
  return orgue_adopt_pack(e, prog, d, n, p);
}
__attribute__((export_name("expand"))) int w_expand(const uint8_t* d, int n, uint8_t** out, int* size) {
  return orgue_expand_pack(d, n, out, size);
}
__attribute__((export_name("synth"))) int w_synth(OrgueEngine* e, int prog, const float* p) { return orgue_make_synth(e, prog, p); }
__attribute__((export_name("unload"))) int w_unload(OrgueEngine* e, int prog) { return orgue_unload(e, prog); }
__attribute__((export_name("style"))) int w_style(OrgueEngine* e, int slot, const uint8_t* d, int n) {
  return orgue_load_style(e, slot, d, n);
}
__attribute__((export_name("setup"))) int w_setup(OrgueEngine* e, int slot, const float* d, int n) {
  return orgue_load_setup(e, slot, d, n);
}
__attribute__((export_name("chart"))) int w_chart(OrgueEngine* e, const uint8_t* d, int n) { return orgue_load_chart(e, d, n); }
__attribute__((export_name("song"))) int w_song(OrgueEngine* e, const uint8_t* d, int n) { return orgue_load_song(e, d, n); }
__attribute__((export_name("audio"))) int w_audio(OrgueEngine* e, const int16_t* d, int n, float rate) {
  return orgue_load_audio(e, d, n, rate);
}
__attribute__((export_name("sf2"))) int w_sf2(OrgueEngine* e, int first, int max, const uint8_t* d, int n, char* names, int size) {
  return orgue_load_sf2(e, first, max, d, n, names, size);
}
__attribute__((export_name("state"))) const float* w_state(OrgueEngine* e) { return orgue_state(e); }
__attribute__((export_name("tape"))) int w_tape(OrgueEngine* e, int16_t* out, int n) { return orgue_tape_drain(e, out, n); }
__attribute__((export_name("drain"))) int w_drain(OrgueEngine* e, float* out, int n) { return orgue_rec_drain(e, out, n); }
}
