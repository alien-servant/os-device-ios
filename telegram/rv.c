#include <stdint.h>
#include "dtb.h"
#define MINI_RV32_RAM_SIZE (64u<<20)
#define MINIRV32_IMPLEMENTATION
__attribute__((import_module("env"),import_name("out"))) extern void out(int);
__attribute__((import_module("env"),import_name("input"))) extern int input(int);
#define MINIRV32_HANDLE_MEM_STORE_CONTROL(a,v) {if((a)==0x10000000)out(v);else if((a)==0x11004004)state->timermatchh=v;else if((a)==0x11004000)state->timermatchl=v;else if((a)==0x11100000)return v;}
#define MINIRV32_HANDLE_MEM_LOAD_CONTROL(a,r) {r=(a)==0x10000005?96|input(0):(a)==0x10000000?input(1):(a)==0x1100bffc?state->timerh:(a)==0x1100bff8?state->timerl:0;}
#include "mini.h"
static uint8_t ram[MINI_RV32_RAM_SIZE];
static struct MiniRV32IMAState cpu;
uint8_t *start(uint32_t entry){
 unsigned offset=sizeof ram-4096;
 for(unsigned i=0;i<sizeof default64mbdtb;i++)ram[offset+i]=default64mbdtb[i];
 *(uint32_t*)(ram+offset+0x13c)=__builtin_bswap32(offset);
 cpu.pc=entry?entry:0x80000000;cpu.regs[11]=0x80000000u+offset;cpu.extraflags=3;return ram;
}
int step(int us){return MiniRV32IMAStep(&cpu,ram,0,us,100000);}
