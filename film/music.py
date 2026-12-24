"""Original soundtrack, synthesised from scratch: 120 BPM, one beat = 0.5 s, cues taken from film.js."""
import numpy as np, wave
SR=44100; N=SR*60; rng=np.random.default_rng(7)
L=np.zeros(N+SR*3); Rr=np.zeros_like(L); send=np.zeros_like(L); duck=np.ones_like(L)
def T(d): return np.arange(int(SR*d))/SR
def put(x,t,v=1,pan=0,rev=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:len(L)-i]*v; L[i:i+len(x)]+=x*(1-max(0,pan)); Rr[i:i+len(x)]+=x*(1+min(0,pan)); send[i:i+len(x)]+=x*rev
f=lambda m:440*2**((m-69)/12)
def lp(x,a):  # FFT low-pass
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(q/a)**4),len(x))
def hp(x,a):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(q/a)**4/(1+(q/a)**4),len(x))
def saw(fr,t): return sum(np.sin(2*np.pi*fr*k*t)/k for k in range(1,14) if fr*k<12000)
# --- drums ---
t=T(.35); KICK=np.sin(2*np.pi*(48*t+ 95*.035*(1-np.exp(-t/.035))))*np.exp(-t*9)+.25*hp(rng.normal(size=len(t)),2500)*np.exp(-t*250)
t=T(.25); CLAP=hp(lp(rng.normal(size=len(t)),6500),900)*(np.exp(-t*22)+.7*(t%.011<.004)*(t<.033))
t=T(.07); HAT=hp(rng.normal(size=len(t)),7500)*np.exp(-t*70)
t=T(.22); OHAT=hp(rng.normal(size=len(t)),7000)*np.exp(-t*16)
def kick(b,v=.8):
    put(KICK,b,v); i=int(b*SR); n=int(.28*SR); duck[i:i+n]=np.minimum(duck[i:i+n],np.linspace(.35,1,n))
# --- instruments ---
def pluck(m,d=.5):
    t=T(d); return (np.sin(2*np.pi*f(m)*t)+.5*np.sin(4*np.pi*f(m)*t)*np.exp(-t*9)+.25*np.sin(8*np.pi*f(m)*t)*np.exp(-t*20))*np.exp(-t*7)*np.minimum(1,t/.003)
def bass(m,d=.24):
    t=T(d); return lp(saw(f(m),t),520)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)+.7*np.sin(2*np.pi*f(m)*t)*np.minimum(1,(d-t)/.02)
def pad(ms,d,c=1500):
    t=T(d); x=sum(saw(f(m)*(1+e),t) for m in ms for e in(-.003,.003)); return lp(x,c)*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.08)
def bell(m,d=1.6):
    t=T(d); return sum(a*np.sin(2*np.pi*f(m)*r*t)*np.exp(-t*k) for r,a,k in((1,1,3),(2.76,.4,6),(5.4,.2,11)))
CH=[(53,[65,69,72,76]),(55,[67,71,74,79]),(57,[69,72,76,79]),(48,[67,72,76,79])]   # F  G  Am C, one bar each
mus=[]
def bar(k): return CH[k%4]
for k in range(30):
    b=k*2; root,ch=bar(k); full=3<=k<13 or 15<=k<24 or k in(25,26)
    if 1<=k<3:                                  # intro groove
        for q in range(4): kick(b+q*.5,.55 if k==1 and q<2 else .75)
    if full:
        for q in range(4):
            kick(b+q*.5); put(OHAT,b+q*.5+.25,.13,.2)
            if q%2: put(CLAP,b+q*.5,.36,0,.12)
        for q in range(16): put(HAT,b+q*.125,.10 if q%2 else .055,-.25)
    if k==24:
        for q in range(4): put(CLAP,b+q*.5,.45,0,.2); kick(b+q*.5)
    if k in(13,14):                             # breakdown: half time
        for q in(0,2): kick(b+q*.5,.6)
        if k==14:
            for q in range(16): put(CLAP,b+q*.125,.04+.018*q)
    mus.append((k,b,root,ch,full))
A0,B0=L.copy(),Rr.copy(); L[:]=0; Rr[:]=0; S0=send.copy(); send[:]=0
MEL=[(0,76),(.75,79),(1,81),(1.5,79)],[(0,74),(.5,76),(.75,79),(1.5,74)],[(0,76),(.75,72),(1,74),(1.5,76)],[(0,79),(.5,76),(1,72),(1.5,74)]
for k,b,root,ch,full in mus:
    if k<27:
        if k>=1: put(pad(ch,2,900 if k<3 or k in(13,14) else 1900),b,.030,0,.012)
        arp=ch+[ch[1]+12]
        for q in range(16):
            if k<1 and q%4: continue
            m=arp[[0,2,1,3,4,2,3,1][q%8]]; put(pluck(m),b+q*.125,.085 if q%4 else .12,.5*np.sin(q*1.3),.05)
    if full or k==24:
        for q in range(8):
            if q%2 or k%2: put(bass(root-12 if root>50 else root),b+q*.25,.23)
        if k%8 not in(3,) and not 3<=k<5:
            for o,m in MEL[k%4]: put(bell(m,1),b+o,.075,-.15,.06)
# finale: hit when the full stop lands (55 s), then let it ring
put(pad([48,60,64,67,72,79],4.9,2600)*np.exp(-T(4.9)*.55),55,.075,0,.05)
for i,m in enumerate([72,76,79,84,88,91,96]): put(bell(m,3),55+i*.09,.10,(-1)**i*.4,.12)
for i,m in enumerate([67,72,76,79,84,79,76,84]): put(pluck(m,.9),56.5+i*.25,.09,(-1)**i*.4,.08)
L*=duck; Rr*=duck; L+=A0; Rr+=B0; send+=S0
# --- sound effects on the picture ---
def boing(t0,p=1,v=.3):
    t=T(.32); put(np.sin(2*np.pi*np.cumsum((210+260*np.exp(-t*9)*np.cos(t*46))*p)/SR)*np.exp(-t*11),t0,v,0,.05)
def pop(t0,p=1,v=.2,pan=0):
    t=T(.09); put(np.sin(2*np.pi*np.cumsum((420+1300*np.exp(-t*55))*p)/SR)*np.exp(-t*42),t0,v,pan,.03)
def jump(t0,v=.13):
    t=T(.3); put(np.sin(2*np.pi*np.cumsum(260+1500*t)/SR)*np.sin(np.pi*t/.3)**1.5,t0,v,0,.04)
def whoosh(t0,d=.55,v=.3):
    t=T(d); n=rng.normal(size=len(t)); a=(t/d)**2.5; put((lp(n,900)*(1-a)+hp(lp(n,6000),700)*a)*a*np.minimum(1,(d-t)/.02),t0-d,v,0,.06)
def hit(t0,v=.5):
    t=T(.8); put(np.sin(2*np.pi*(42*t+4*(1-np.exp(-t*25))))*np.exp(-t*5),t0,v)
def ding(t0,m=84,v=.13):
    for i,k in enumerate((0,4,7,12)): put(bell(m+k,1.4),t0+i*.055,v,(-1)**i*.3,.12)
def tick(t0,v=.07,p=1): put(hp(rng.normal(size=300),3000)*np.exp(-np.arange(300)/60),t0,v); pop(t0,p*1.8,v*.5)
def riser(t0,t1,v=.10):
    d=t1-t0; t=T(d); put((lp(saw(1,t)*0+np.sin(2*np.pi*np.cumsum(180+700*(t/d)**2)/SR),3000)+.4*hp(rng.normal(size=len(t)),4000)*(t/d))*(t/d)**1.5*np.minimum(1,(d-t)/.02),t0,v,0,.05)
for i,b in enumerate((.5,1,1.5,2,2.5,3)): boing(b,.8+i*.12,.38)
hit(3); ding(3,79); pop(4,1.2); jump(5,.14); boing(5.5,1.5,.2)
for c in(6,14,20,26,32,38,44,48,50): whoosh(c); hit(c,.35)
for i,b in enumerate((6.5,8.5,10.5,12.5)):
    boing(b,.7+i*.13,.42); pop(b+.05,1+i*.15,.22)
    if i: jump(b-.8)
riser(14.1,17.4); ding(17.5,79)
for i in range(9): pop(20.6+i*.24*(1+i*.02),1.5-i*.09,.13)
ding(23,81)
for i in range(18): tick(26.15+i*.042,.09,1+rng.random()*.4)
pop(27,1.2)
for i in range(22): tick(27.1+i*.05,.06,.9+rng.random()*.3)
whoosh(28.5,.3); hit(28.5,.45)
for i in range(40): pop(28.55+i*.02,.8+i*.05,.05,rng.uniform(-.7,.7))
riser(29.6,30.35,.12); ding(30.4,84,.15)
ding(35.5,79); jump(34.4,.08)
jump(38.2)
for i,b in enumerate((39,39.5,40)): boing(b,1+i*.2,.3); pop(b,1.3+i*.2,.2)
for i in range(39): tick(40.95+i*.027,.075,1+i*.03)
ding(42,84); jump(44.3)
boing(45,.8,.4)
for i in range(29): pop(45+(i%10)*.03+(i//10)*.17,.7+rng.random()*.9,.12,rng.uniform(-.6,.6))
ding(46,81)
for i in range(4): boing(48+i*.5,.6,.28); [pop(48.06+i*.5+j*.06,1.2+j*.25,.12) for j in range(3)]
for i in range(18): pop(50.05+i*.0625,.8+i*.07,.13,np.sin(i))
whoosh(53.95,.5,.22); riser(54,54.97,.14)
for i in range(12): pop(54.02+i*.035,1+i*.08,.12)
hit(55,.9); boing(55,1,.4); pop(56.5+.05,1.3,.18); jump(58,.12); boing(58.5,1.5,.25); ding(58.9,91,.09)
# --- reverb, glue, fade ---
n=int(1.6*SR); ir=lambda s:np.random.default_rng(s).normal(size=n)*np.exp(-np.arange(n)/SR*4.2)
sz=2**int(np.ceil(np.log2(len(L)+n))); F=np.fft.rfft(hp(send,200),sz)
for ch,s in((L,1),(Rr,2)): ch+=np.fft.irfft(F*np.fft.rfft(ir(s),sz),sz)[:len(L)]*.09
o=np.stack([L,Rr],1)[:N]; o/=np.percentile(np.abs(o),99.7); o=np.tanh(o*1.05)*.88
o[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o*32767).astype('<i2').tobytes()); w.close()
