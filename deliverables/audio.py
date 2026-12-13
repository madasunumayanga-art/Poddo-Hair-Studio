import numpy as np, wave
sr=44100; T=12; n=sr*T; t=np.arange(n)/sr
rng=np.random.default_rng(5)
F=[l.split() for l in open('/home/user/film/pathdata.txt')]
fz=np.array([float(l[2]) for l in F if l[0]=='F']); ft=np.arange(len(fz))/24
wx=np.array([float(l[2]) for l in F if l[0]=='W'])
ev=[[float(v) for v in l[1:]] for l in F if l[0]=='E']
def lp(x,a):
    y=np.zeros_like(x); s=0.
    for i in range(len(x)):
        s+=a*(x[i]-s); y[i]=s
    return y
L=np.zeros(n);R=np.zeros(n)
def add(i,s,gl=1,gr=1):
    d=min(len(s),n-i)
    if d<=0:return
    L[i:i+d]+=s[:d]*gl;R[i:i+d]+=s[:d]*gr
w=lp(rng.standard_normal(n),.02)*(.5+.5*np.sin(2*np.pi*.13*t)**2); w=w/np.abs(w).max()*.10
L+=w;R+=np.roll(w,311)
z=np.interp(t,ft,fz); amp=np.clip(14/z,0,1)
ph=2*np.pi*np.cumsum(46+3*np.sin(2*np.pi*.4*t))/sr
eng=(np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph+1))*(1+.15*np.sin(2*np.pi*11*t))
eng=lp(eng,.12)*amp*.55
L+=eng;R+=eng
def horn(t0,f,dur,g):
    k=np.arange(int(dur*sr))/sr
    env=np.minimum(1,k/.15)*np.exp(-np.maximum(0,k-dur*.6)*3)
    s=(np.sin(2*np.pi*f*k)+.5*np.sin(2*np.pi*f*2.01*k)+.3*np.sin(2*np.pi*f*3*k))*env*g
    add(int(t0*sr),lp(s,.25),1,1)
horn(.5,98,1.6,.22);horn(2.4,98,.7,.1);horn(9.45,131,.9,.12);horn(9.45,98,.9,.12)
for e in ev[:18]:
    k=np.arange(int(.5*sr))/sr
    f=900+500*((e[1]*3)%1)
    s=np.sin(2*np.pi*(f+f*.6*np.exp(-k*60))*k)*np.exp(-k*22)*.05*e[3]
    pan=np.clip(e[1]/4,-1,1)
    add(int(e[0]*sr),s,(1-pan)*.7+.3,(1+pan)*.7+.3)
tt=4.3
while tt<7.9:
    u=(tt-4.3)/3.6; v=max(.05,1-u); x=np.interp(tt,np.arange(len(wx))/24,wx)
    k=np.arange(int(.02*sr))/sr
    c=rng.standard_normal(len(k))*np.exp(-k*400)*.09*(.4+.6*v)+np.sin(2*np.pi*3200*k)*np.exp(-k*500)*.05
    pan=np.clip(x/4,-1,1)
    add(int(tt*sr),c,(1-pan)/1.2,(1+pan)/1.2)
    tt+=.022+.07*u**1.6
k=np.arange(int(1.6*sr))/sr
th=np.sin(2*np.pi*(150-60*k)*k)*np.exp(-k*24)*.55
ring=sum(np.sin(2*np.pi*f*k)*np.exp(-k*(3+f/900))*a for f,a in [(1180,.12),(1890,.08),(2750,.05),(3510,.03)])
sp=lp(rng.standard_normal(len(k)),.3)*np.exp(-k*14)*.2
add(int(7.9*sr),th+ring+sp,.8,.6)
k=np.arange(int(.2*sr))/sr
add(int(8.35*sr),np.sin(2*np.pi*2200*k)*np.exp(-k*80)*.04)
fade=np.minimum(1,t/.3)*np.minimum(1,(T-t)/.8)
L*=fade;R*=fade
g=.85/max(np.abs(L).max(),np.abs(R).max())
st=np.stack([L*g,R*g],1)
with wave.open('/home/user/film/audio.wav','wb') as wf:
    wf.setnchannels(2);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes((st*32767).astype('<i2').tobytes())
print('ok')
