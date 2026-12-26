"""Original loop for the local ticket: 16 bars, 96 BPM. All instruments synthesized locally."""
import numpy as np, wave
from math import pi
sr=44100
beat=.625
N=round(sr*beat*64)
rng=np.random.default_rng(49281)
dry=np.zeros((N,2))
wet=np.zeros_like(dry)
def place(at,w,pan=0.0,send=.1):
 idx=round(at*sr)%N
 x=w[:,None]*np.sqrt(.5*np.array([1-pan,1+pan]))[None,:]
 l=min(N-idx,len(w))
 dry[idx:idx+l]+=x[:l];wet[idx:idx+l]+=send*x[:l]
 if l<len(w):
  dry[:len(w)-l]+=x[l:];wet[:len(w)-l]+=send*x[l:]
def tone(at,pitch,length,level,kind='key',pan=0):
 f=440*2**((pitch-69)/12)
 dur=beat*length
 tail={'key':.52,'celesta':.75,'felt':.85,'bass':.16,'harp':.33}[kind]
 t=np.arange(int((dur+tail)*sr))/sr
 a=2*pi*f*t
 sine=np.sin
 if kind=='celesta':
  w=sine(a+.35*np.exp(-t*18)*sine(2.003*a))+.32*sine(2.001*a)*np.exp(-t*3.65)+.105*sine(3.014*a)*np.exp(-t*8.4)+.10*sine(4.13*a)*np.exp(-t*24)+.045*sine(6.27*a)*np.exp(-t*45)
  w*=np.exp(-t*2.42)*(.87+.13*np.cos(14*t));attack=.004;send=.33
 elif kind=='key':
  w=.63*sine(a+.55*np.exp(-t*12)*sine(2*a))+.4*sine(a*1.0011)+.14*np.exp(-t*5.5)*sine(2.001*a)+.06*sine(3*a)*np.exp(-t*9)
  w*=np.exp(-t*2.16);attack=.009;send=.21
 elif kind=='harp':
  w=(sine(a)+.42*sine(2*a+.05)+.18*sine(3*a)*np.exp(-15*t)+.07*sine(5*a)*np.exp(-28*t))*np.exp(-t*5.8)
  attack=.003;send=.25
 elif kind=='felt':
  w=(.52*sine(a*1.0019)+.48*sine(.9985*a+.05)+.12*sine(2.002*a))*np.exp(-t*.66)
  attack=.11;send=.23
 else:
  w=(sine(a+.18*sine(a)*np.exp(-4.5*t))+.23*sine(2*a)*np.exp(-t*2)+.095*sine(3*a+.2)*np.exp(-5*t))*np.exp(-t*1.55)
  attack=.011;send=.018
 w*= (1-np.exp(-t/attack))*np.exp(-np.maximum(t-dur,0)*7.5/tail)
 place(at*beat,w*level,pan,send)
def tap(at,k,amp,pan=0):
 t=np.arange(int(.28*sr))/sr
 n=rng.standard_normal(len(t))
 if k=='kick':
  w=np.sin(2*pi*(54*t+2.0*(1-np.exp(-48*t))))*np.exp(-18*t)
 elif k=='wood':
  w=np.sin(2*pi*394*t)*np.exp(-48*t)+.47*np.sin(2*pi*629*t)*np.exp(-80*t)+n*.16*np.exp(-87*t)
 else:
  h=np.diff(n,prepend=0)
  w=h*np.exp(-42*t)*.35
 w*=1-np.exp(-t*550)
 place(at*beat,w*amp,pan,.018 if k=='kick' else .09)
# Bass and open electric-piano voicings.
bars=[
 (38,[57,61,64,66]), (37,[52,57,59,64]), (35,[54,57,61,62]), (33,[55,59,62,64]),
 (31,[54,57,59,62]), (30,[52,57,61,64]), (28,[50,54,55,59]), (33,[55,59,61,64]),
 (35,[54,57,61,62]), (37,[52,57,59,64]), (38,[54,57,61,64]), (42,[57,61,64,69]),
 (31,[54,57,59,62]), (30,[50,57,62,64]), (28,[55,59,62,66]), (33,[55,59,61,64])
]
# Each melody event is a beat offset, a MIDI pitch, and a held length in beats.
melody=[
 [(0,78,.8),(.78,81,.35),(1.53,76,.55),(2.52,74,.62),(3.24,81,.38)],
 [(.02,80,.7),(1.02,76,.72),(2.27,71,.35),(2.8,73,.4)],
 [(.04,74,.72),(.78,78,.34),(1.52,81,.8),(2.51,85,.5),(3.05,83,.6)],
 [(.28,81,1.04),(1.8,76,.65),(2.77,74,.64)],
 [(0,71,.56),(.54,74,.35),(1.26,78,.7),(2.52,81,.38),(3.02,79,.65)],
 [(.05,76,.82),(1.3,73,.55),(2.53,69,.55),(3.3,73,.28)],
 [(0,74,.56),(.77,71,.31),(1.55,67,.76),(2.5,71,.39),(3.03,76,.7)],
 [(.27,74,.55),(1.02,73,1.05),(3.29,76,.41)],
 [(.03,78,.73),(.79,81,.42),(1.5,83,.91),(2.76,81,.42),(3.35,78,.36)],
 [(.24,76,.65),(1,73,.68),(2.23,76,.46),(2.79,81,.9)],
 [(.02,86,.83),(1.02,81,.48),(1.56,78,.7),(2.75,76,.38),(3.32,74,.3)],
 [(.01,73,.55),(.77,69,.45),(1.53,76,1.12)],
 [(.03,71,.68),(.77,74,.4),(1.52,79,.84),(2.75,78,.39),(3.28,74,.34)],
 [(.24,69,.65),(1.02,74,.64),(2.26,76,.41),(2.82,78,.84)],
 [(0,79,.86),(1.26,76,.58),(2.02,71,.56),(2.79,74,.54)],
 [(.02,73,.66),(.81,76,.4),(1.56,69,.78),(3.29,73,.32)]
]
for i,(root,ch) in enumerate(bars):
 b=4*i
 for j,n in enumerate(ch):
  tone(b+.016*j,n,1.13,.064-.003*j,'key',(j-1.5)*.24)
  tone(b+.05,n,3.34,.021,'felt',(-1)**j*.5)
  if j>0:tone(b+2.53+.015*(3-j),n,1.0,.042,'key',(.5-j*.21))
 tone(b,root,1.45,.165,'bass')
 tone(b+2.07,root+12,.64,.08,'bass')
 if i%4!=3:tone(b+3.28,root+7,.46,.058,'bass')
 for j,(pos,note,duration) in enumerate(melody[i]):
  tone(b+pos,note,duration,.118*(1 if j==0 else .88)*rng.uniform(.95,1.05),'celesta',.085*np.sin(i*1.25))
  if i in (2,5,9,12,14) and j==0:tone(b+pos+.02,note-12,duration,.05,'key',.16)
 for pos,k in [(.55,1),(1.79,3),(2.29,2),(3.58,0)]:
  if i%4==3 and pos<2.2:continue
  tone(b+pos,ch[k]+12,.34,.031 if k!=3 else .023,'harp',.46 if i%2 else -.46)
 if i%4==3:
  for j in range(3):tone(b+2.52+.222*j,ch[j+1]+12,.5,.049,'harp',-.35+j*.28)
 for u in [0,2]:tap(b+u,'kick',.080 if not u else .06)
 for u in [1.01,3.013]:tap(b+u,'wood',.025,.24)
 for j in range(8):
  if i%4==3 and j in (4,6):continue
  tap(b+j/2+(0 if j%2==0 else .046)+rng.uniform(-.012,.012),'brush',.017 if j%2 else .009,(-1)**j*.32)
# Circular convolution bakes the sustain, room and echoes into the start of the loop.
mix=dry.copy()
for side in range(2):
 t=np.arange(int(1.65*sr))/sr
 room=rng.normal(0,1,len(t))*np.exp(-t*4.8)*(1-np.exp(-t*60))
 room=np.convolve(room,[.08,.2,.44,.2,.08],mode='same')
 room[:int(.023*sr)]=0
 room*=.75/np.linalg.norm(room)
 room[int(beat*(.75 if side==0 else 1.25)*sr)]+=.5
 room[int(beat*(1.5 if side==0 else 1.75)*sr)]+=.21
 mix[:,side]+=np.fft.irfft(np.fft.rfft(wet[:,1-side])*np.fft.rfft(room,N),N)
mix-=mix.mean(axis=0)
mix=np.tanh(mix*1.85)
mix*=.8/np.max(np.abs(mix))
print('seconds',len(mix)/sr,'peak',np.max(abs(mix)),'rms',np.sqrt(np.mean(mix**2)),'seam',mix[0]-mix[-1])
with wave.open('orbit.wav','wb') as out:
 out.setnchannels(2);out.setsampwidth(2);out.setframerate(sr);out.writeframes(np.round(mix*32767).astype('<i2').tobytes())
