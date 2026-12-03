from pathlib import Path
import math, sys, re, json, subprocess
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile

R=Path(__file__).resolve().parents[1];SR=48000;N=SR*5;beat=60/144
bus=np.zeros((N,2));rng=np.random.default_rng(187)
def time(d):return np.arange(round(d*SR))/SR
def note(n):return 440*2**((n-69)/12)
def env(t,a,r):
    return np.minimum(t/a,1)*np.minimum(np.maximum(t[-1]-t,0)/r,1)
def hit(at,sound,amp,pan=.5):
    ii=(round(at*SR)+np.arange(len(sound)))%N
    bus[ii,0]+=sound*amp*math.cos(pan*math.pi/2)
    bus[ii,1]+=sound*amp*math.sin(pan*math.pi/2)
def noise(t,band):
    return sosfilt(butter(3,band,fs=SR,btype='bandpass',output='sos'),rng.normal(0,1,t.size))
def kick(at,vol=1):
    t=time(.25);ph=math.tau*(51*t+4.2*(1-np.exp(-t/.024)))
    snd=np.sin(ph)*np.exp(-t/.071)+.14*noise(t,[2400,7400])*np.exp(-t/.005)
    hit(at,snd*env(t,.0015,.014),vol)
def snare(at,vol=1):
    t=time(.18)
    clap=noise(t,[1100,8300])*(np.exp(-t/.044)+.48*np.exp(-((t-.014)/.006)**2))
    hit(at,(clap+.32*np.sin(math.tau*189*t)*np.exp(-t/.026))*env(t,.001,.012),vol,.53)
def hat(at,openhat=False,vol=1,pan=.65):
    t=time(.147 if openhat else .064)
    z=noise(t,[6800,14800])+np.sin(math.tau*8311*t)*.15
    hit(at,z*np.exp(-t/(.045 if openhat else .011))*env(t,.001,.008),vol,pan)
def bass(at,midi,dur,vol):
    t=time(dur);f=note(midi)
    s=np.sin(math.tau*f*t)+.38*np.sin(math.tau*f*2*t)*np.exp(-t/.09)+.17*np.sin(math.tau*f*3*t)*np.exp(-t/.07)
    hit(at,s*env(t,.009,.037)*np.exp(-t/.45),vol)
def pluck(at,midi,dur,vol,pan):
    t=time(dur);f=note(midi)
    mod=1.9*np.exp(-t/.032)*np.sin(math.tau*f*2*t)
    s=(np.sin(math.tau*f*t+mod)+.3*np.sin(math.tau*f*2.003*t)+.13*np.sin(math.tau*f*3*t))
    y=s*env(t,.003,.030)*np.exp(-t/.11)
    hit(at,y,vol,pan);hit(at+beat*.75,y,vol*.18,1-pan);hit(at+beat*1.5,y,vol*.06,pan)
for bar,root in enumerate([38,34,33]):
    at=bar*4*beat
    for b in (0,1,2,3):kick(at+b*beat,.89 if b%2==0 else .73)
    for b in (1,3):snare(at+b*beat,.57)
    for n in range(8):hat(at+beat*n/2,openhat=(n in [3,7]),vol=.26 if n%2 else .14,pan=.36+.28*(n%2))
    for n in range(1,32,2):
        hat(at+beat*n/8,vol=.085 if n%4==1 else .047,pan=.44 if n%4==1 else .68)
    for b,d,step,v in [(0,.55,0,.48),(.75,.23,12,.37),(1.5,.37,7,.40),(2,.57,0,.46),(2.75,.22,12,.40),(3.5,.36,7,.39)]:
        bass(at+beat*b,root+step,d*beat,v)
    triad=[[62,65,69],[62,65,70],[61,64,69]][bar]
    for b in [.5,2.5]:
        for j,n in enumerate(triad):pluck(at+beat*b+.003*j,n,.16,.080,.26+.23*j)
    melody=[[74,77,81,79,77],[77,74,70,74,77],[76,73,69,73,76]][bar]
    for b,n in zip([.25,1.25,1.75,2.75,3.25],melody):pluck(at+beat*b,n,.21,.23,.48 if b<2 else .62)
# Quiet two-note sparkle aligned to the one winning exposure.
for offset,midi in [(0,89),(.052,93)]:
    t=time(.18)
    hit(187/60+offset,np.sin(math.tau*note(midi)*t)*np.exp(-t/.048)*env(t,.004,.018),.063,.6)
# Two milliseconds of raised-cosine taper at the loop boundary preserves the kick attack.
edge=96;curve=.5-.5*np.cos(np.linspace(0,np.pi,edge));bus[:edge]*=curve[:,None];bus[-edge:]*=curve[::-1,None]
bus=np.tanh(bus*1.27);out=R/'out/v2/arcade.wav'
out.parent.mkdir(exist_ok=True,parents=True)
def save(a):wavfile.write(out,SR,np.int16(np.clip(a,-1,1)*32767))
def read_stats():
    r=subprocess.run(['ffmpeg','-hide_banner','-i',str(out),'-af','loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
    return json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}')+1])
save(bus*.80);s=read_stats()
gain=min(-14-float(s['input_i']),-1.8-float(s['input_tp']))
save(bus*.80*10**(gain/20));print(read_stats())
