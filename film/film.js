/* One-minute animated CV. Every frame is a pure function of time: draw(t).
   Hero: the full stop of "Pedro Rosado." Music is 120 BPM, so one beat = 0.5 s
   and every landing, pop and cut sits on a beat. */
const cv=document.getElementById('c'),g=cv.getContext('2d');
const A='#ff9f0a',Y='#ffd60a',C='#ff6a3d',K='#000',W='#f5f5f7',M='#8e8e93',D='#1d1d1f',TAU=Math.PI*2;
// ---------- maths and easing ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,pr=(t,a,d)=>cl((t-a)/d);
const oC=p=>1-(1-p)**3,oE=p=>p>=1?1:1-2**(-10*p),io=p=>p<.5?4*p**3:1-(-2*p+2)**3/2,iC=p=>p**3;
const oB=p=>p<=0?0:p>=1?1:1+2.9*(p-1)**3+1.9*(p-1)**2;
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
// ---------- drawing helpers ----------
const bg=c=>{g.fillStyle=c;g.fillRect(-3000,-3000,8000,8000)};
function T(s,x,y,size,o={}){g.save();g.globalAlpha*=o.a??1;g.font=`${o.w??700} ${size}px ID`;g.letterSpacing=(o.ls??-size*.025)+'px';
  g.textAlign=o.al??'left';g.textBaseline='alphabetic';g.translate(x,y);if(o.s!=null)g.scale(o.s,o.s);if(o.r)g.rotate(o.r);g.fillStyle=o.c??W;g.fillText(s,0,0);g.restore()}
function tw(s,size,w=700){g.save();g.font=`${w} ${size}px ID`;g.letterSpacing=-size*.025+'px';const m=g.measureText(s).width;g.restore();return m}
// text rising out of a mask, one word after another
function rise(s,x,y,size,p0,t,o={}){const ws=s.split(' ');let tot=tw(s,size,o.w),cx=o.al==='center'?x-tot/2:x;const sp=tw('a a',size,o.w)-2*tw('a',size,o.w);
  ws.forEach((w,i)=>{const p=oE(pr(t,p0+i*(o.st??.07),.6));if(p>0){g.save();g.beginPath();g.rect(cx-20,y-size*1.02,tw(w,size,o.w)+60,size*1.32);g.clip();T(w,cx,y+(1-p)*size*1.25,size,{...o,al:'left'});g.restore()}cx+=tw(w,size,o.w)+sp})}
function rr(x,y,w,h,r,f,st,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw??6;g.stroke()}}
const dot=(x,y,r,f)=>{if(r<=0)return;g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
function line(pts,c,lw,dash){if(pts.length<2)return;g.save();g.strokeStyle=c;g.lineWidth=lw;g.lineJoin=g.lineCap='round';if(dash)g.setLineDash(dash);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.restore()}
// squash that rings after a landing at tl
const sq=(t,tl)=>{const d=t-tl;return d<0||d>.9?0:.38*Math.exp(-d*7)*Math.cos(d*24)};
/* the hero: anchored at its contact point (x, yb) */
function hero(x,yb,r,o={}){const s=o.sq??0,sx=1+s,sy=1-s;g.save();g.translate(x,yb);
  if(o.glow!==false&&o.c!==K){const G=g.createRadialGradient(0,-r,r*.4,0,-r,r*3.4);G.addColorStop(0,'rgba(255,159,10,.38)');G.addColorStop(1,'rgba(255,159,10,0)');g.fillStyle=G;g.beginPath();g.arc(0,-r,r*3.4,0,TAU);g.fill()}
  g.rotate(o.tilt??0);g.scale(sx,sy);
  const c=o.c??A;if(c===A){const G=g.createRadialGradient(-r*.35,-r*1.45,r*.1,0,-r,r*1.15);G.addColorStop(0,Y);G.addColorStop(.65,A);G.addColorStop(1,C);g.fillStyle=G}else g.fillStyle=c;
  g.beginPath();g.arc(0,-r,r,0,TAU);g.fill();
  const e=o.eyes??1;if(e>0){const lx=(o.lx??0)*r*.26,ly=(o.ly??0)*r*.22,ec=c===K?W:K;[-1,1].forEach(k=>{const cl2=(o.blink??0)||(o.wink&&k>0?o.wink:0);g.fillStyle=ec;g.beginPath();g.ellipse(k*r*.3+lx,-r*1.12+ly,r*.115*e,Math.max(r*.03,r*.24*e*(1-cl2)),0,0,TAU);g.fill()});
    if(o.smile){g.strokeStyle=ec;g.lineWidth=r*.09;g.lineCap='round';g.beginPath();g.arc(lx,-r*.86+ly,r*.27,.25,Math.PI-.25);g.stroke()}}
  g.restore()}
const blink=t=>{const m=t%2.7;return m>2.55?Math.sin((m-2.55)/.15*Math.PI):0};
const arc=(p,x0,y0,x1,y1,h)=>[mix(x0,x1,p),mix(y0,y1,p)-4*h*p*(1-p)];
const bop=(t,h)=>Math.abs(Math.sin(Math.PI*t/.5))*h;            // hop that lands on each beat
const bsq=t=>{const p=(t%.5+.5)%.5/.5;return .16*Math.max(0,1-Math.min(p,1-p)*7)};
function burst(x,y,t,n,cs,R=300,seed=0){if(t<0||t>1.1)return;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(i+seed),v=R*(.5+rnd(i+seed+50)*.7),p=oC(t/1.1);dot(x+Math.cos(a)*v*p,y+Math.sin(a)*v*p+240*t*t,(1-t/1.1)*(7+rnd(i+9+seed)*11),cs[i%cs.length])}}
function big(s,x,y,size,t,t0,o={}){const p=pr(t,t0,.45);if(p>0)T(s,x,y,size,{w:900,ls:-size*.045,s:mix(.5,1,oB(p)),a:cl(p*4),...o})}
// ---------- scenes: each gets local time, may be negative while the iris opens ----------
const NAME='Pedro Rosado',NS=230,BASE=600;let NX,NW,PX;
function nameAt(fn){let x=NX;[...NAME].forEach((ch,i)=>{fn(ch,NX+tw(NAME.slice(0,i),NS,900)*1,i);})}
function s1(t){bg(K);const L=[.5,1,1.5,2,2.5,3],X=[NX-130,...[.2,.42,.62,.83].map(f=>NX+NW*f),PX];let x,y,r=62,s=0;
  if(t<.5){[x,y]=[X[0],mix(-120,BASE,iC(pr(t,.05,.45)))]}
  else if(t<3){const k=Math.min(4,Math.floor((t-.5)/.5)),p=(t-L[k])/.5;[x,y]=arc(p,X[k],BASE,X[k+1],BASE,k==4?330:210);r=mix(62,30,iC(pr(t,2.5,.5)))}
  else{x=PX;y=BASE;r=30}
  L.forEach(l=>s+=sq(t,l));
  // letters are thrown up as the dot passes
  nameAt((ch,lx,i)=>{const f=(lx-NX+40)/NW;let tt=3;for(let k=0;k<5;k++)if(X[k+1]>lx+tw(ch,NS,900)*.6){const q=(lx+tw(ch,NS,900)*.6-X[k])/(X[k+1]-X[k]);tt=L[k]+.5*cl(q)+.04;break}
    const p=pr(t,tt,.5);if(p>0){g.save();g.beginPath();g.rect(0,0,1920,BASE+70);g.clip();T(ch,lx,BASE+(1-oB(p))*230,NS,{w:900,ls:0});g.restore()}});
  L.forEach((l,k)=>{const p=pr(t,l,.5);if(p>0&&p<1){g.save();g.globalAlpha=1-p;g.strokeStyle=A;g.lineWidth=5*(1-p);g.beginPath();g.ellipse(X[k],BASE+4,40+150*oC(p),10+22*oC(p),0,0,TAU);g.stroke();g.restore()}});
  if(t>=3)burst(PX,BASE-20,t-3,22,[A,Y,C,W],330);
  if(t<4.1)rise('Data Scientist',960,740,84,3.1,t,{al:'center',c:A});
  if(t>=4)rise('My CV, in 60 seconds.',960,740,84,4,t,{al:'center',c:W});
  if(t>5){y=BASE-bop(t,90)*(t<5.5?1:0);r=30+30*oC(pr(t,5,.5));}
  hero(x,y,r,{sq:s,eyes:t<3?1:cl(pr(t,4.6,.3)),lx:t<3?.9:0,ly:t<3?.2:0,blink:blink(t),smile:t>4.9})}
const STOPS=[['2018','Industrial Engineering','University of Coimbra'],['2021','MSc + Erasmus in Ljubljana','Industrial Engineering and Management'],['2023','Data Scientist at MC Sonae','Portugal’s largest retailer'],['2024','MSc Data Science','University of Porto']];
function gear(x,y,r,a,c,h){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;for(let i=0;i<8;i++){g.rotate(TAU/8);g.beginPath();g.roundRect(-r*.17,-r*1.25,r*.34,r*.5,r*.06);g.fill()}dot(0,0,r,c);dot(0,0,r*.42,h);g.restore()}
function icon(i,x,y,t){ // y = ground
  if(i==0){gear(x-40,y-92,64,t*1.6,K,A);gear(x+88,y-58,38,-t*2.7+.3,K,A)}
  if(i==1){const q=Math.sin(t*2)*10;g.save();g.translate(x+10,y-110+q);g.rotate(-.22);g.fillStyle=K;g.beginPath();g.ellipse(0,0,120,25,0,0,TAU);g.fill();g.beginPath();g.moveTo(20,0);g.lineTo(-45,85);g.lineTo(-80,85);g.lineTo(-32,0);g.lineTo(-62,-66);g.lineTo(-34,-66);g.closePath();g.fill();g.beginPath();g.moveTo(-90,-6);g.lineTo(-128,-54);g.lineTo(-100,-54);g.lineTo(-58,-10);g.fill();for(let k=0;k<4;k++)dot(48+k*-26,-7,5,A);g.restore()}
  if(i==2){rr(x-115,y-135,230,135,8,K);for(let k=0;k<5;k++){g.fillStyle=k%2?W:C;g.beginPath();g.roundRect(x-130+k*52,y-172,52,54,[0,0,26,26]);g.fill()}rr(x-88,y-95,75,55,6,Y);rr(x+20,y-95,62,95,6,Y)}
  if(i==3){g.fillStyle=K;g.beginPath();g.moveTo(x,y-190);g.lineTo(x+150,y-128);g.lineTo(x,y-66);g.lineTo(x-150,y-128);g.fill();g.beginPath();g.roundRect(x-75,y-112,150,92,[0,0,40,40]);g.fill();const w=Math.sin(t*4)*.16;g.save();g.translate(x+122,y-134);g.rotate(w);line([[0,0],[0,82]],K,7);dot(0,92,14,C);g.restore()}}
function s2(t){bg(A);const S=1180,U=150,L=[.5,2.5,4.5,6.5];let k=0;for(let i=1;i<4;i++)if(t>=L[i]-.8)k=i;
  const px=i=>i*S-190,py=i=>760-i*U;let x,y,s=0,p=1;
  if(t<.5){const q=pr(t,-.1,.6);[x,y]=arc(q,-700,860,px(0),py(0),330)}
  else if(k&&t<L[k]){p=(t-(L[k]-.8))/.8;[x,y]=arc(p,px(k-1),py(k-1),px(k),py(k),300)}
  else{x=px(k);const nx=k<3?L[k+1]-.8:9;y=py(k)-(t>L[k]+.5&&t<nx-.2?bop(t,46):0);if(t>nx-.2)s=.3*pr(t,nx-.2,.2);else if(t>L[k]+.5)s=bsq(t)}
  L.forEach(l=>s+=sq(t,l));const cp=t<.5?0:k&&t<L[k]+.25?io(cl((t-(L[k]-.8))/1.05)):1,cX=k?mix((k-1)*S,k*S,t<.5?0:cp):0,cY=k?mix((k-1)*U,k*U,cp):0;
  // parallax sun and dots
  dot(1500-cX*.12,330,230,'#ffb63d');for(let i=0;i<46;i++)dot(((rnd(i)*3600-cX*.35)%2400+2400)%2400-200,rnd(i+80)*1000+cY*.3,6+rnd(i+20)*12,'#ffb63d');
  for(let i=0;i<9;i++){g.fillStyle='#f28f00';g.beginPath();g.ellipse(i*640-cX*.5,1120+cY*.35,520,300+rnd(i)*150,0,0,TAU);g.fill()}
  g.save();g.translate(960-cX,cY);
  STOPS.forEach((st,i)=>{const X=i*S,yy=py(i),q=sq(t,L[i])*34;rr(X-350,yy+q,700,1800,36,K);g.fillStyle='#262626';g.beginPath();g.roundRect(X-350,yy+q,700,26,[36,36,0,0]);g.fill();
    const a=pr(t,L[i]+.02,.45);if(a>0){g.save();g.globalAlpha=i<k?1-cl(cp*2.2):1;g.save();g.translate(X+150,yy+q);g.scale(oB(a),oB(a));icon(i,0,0,t);g.restore();
      big(st[0],X,yy-370,270,t,L[i],{al:'center',c:K});rise(st[1],X,yy-275,72,L[i]+.12,t,{al:'center',c:K,w:900});rise(st[2],X,yy-212,42,L[i]+.25,t,{al:'center',c:'#5c3600'});g.restore()}});
  hero(x,y,66,{c:K,sq:s,lx:k<3?.7:.2,ly:-.3,tilt:p<1?mix(-.25,.25,p):0,blink:blink(t),smile:k==3||p<1});
  if(k&&p<1)for(let j=1;j<7;j++){const q=cl(p-j*.055);const[a,b]=arc(q,px(k-1),py(k-1),px(k),py(k),300);g.globalAlpha=.32-j*.045;dot(a,b-66,60-j*7,K);g.globalAlpha=1}
  g.restore()}
const FX=x=>760+Math.sin(x/118)*92+Math.sin(x/51+1)*30-x*.045;
function s3(t){bg(K);for(let i=0;i<9;i++)line([[80,480+i*62],[1840,480+i*62]],'#161617',2);
  const h=io(pr(t,.1,3.1)),X0=120,X1=1720,NOW=1180,x=mix(X0,X1,h);
  const f=pr(x,NOW,X1-NOW),up=(q,m)=>FX(q)-Math.pow(cl((q-NOW)/(X1-NOW)),.6)*m;
  if(x>NOW){[[235,'rgba(255,106,61,.28)'],[125,'rgba(255,159,10,.4)']].forEach(([m,c])=>{g.fillStyle=c;g.beginPath();for(let q=NOW;q<=x;q+=8)g.lineTo(q,up(q,m));for(let q=x;q>=NOW;q-=8)g.lineTo(q,FX(q));g.fill()})}
  line([[NOW,450],[NOW,1010]],'#48484a',3,[6,14]);if(t>1.7)T('today',NOW,1050,32,{al:'center',c:M,a:pr(t,1.7,.3)});
  const P=[];for(let q=X0;q<=x;q+=6)P.push([q,FX(q)]);for(let i=0;i<54;i++){const q=X0+i*20;if(q<x&&q<NOW)dot(q,FX(q)+(rnd(i)-.5)*74,6*oB(pr(x-q,0,60)),'#6e6e73')}
  line(P.filter(p=>p[0]<=NOW),W,9);line(P.filter(p=>p[0]>=NOW-6),A,11);
  if(t>3.1)[['P80',235,C],['P65',125,A],['P50',0,W]].forEach(([n,m,c],i)=>T(n,X1+26,up(X1,m)+13+(i==2?16:0),40,{c,w:900,a:pr(t,3.1+i*.1,.2)}));
  rise('Forecasting the daily workload',120,150,60,.1,t,{c:W});rise('LightGBM in production',120,212,42,.3,t,{c:M});
  const cn=Math.round(20*oC(pr(t,2.3,1.1)));if(t>2.3){T(`€${cn}K`,110,410,210,{w:900,ls:-9,c:A,s:1+.12*Math.max(0,sq(t,3.5))*2});rise('saved per month (up to)',tw('€20K',210,900)+130,405,54,3.5,t,{c:W})}
  const sl=(FX(x+6)-FX(x-6))/12;let bx=x,by=FX(x)-4,s=0;if(t>3.3){by-=bop(t,60);s=bsq(t)}
  for(let j=1;j<8&&t<3.2;j++){const q=x-j*22*(h*(1-h)*4);if(q>X0){g.globalAlpha=.25-j*.03;dot(q,FX(q)-46,44-j*4,A);g.globalAlpha=1}}
  if(t>3.5)burst(330,340,t-3.5,20,[A,Y,W],420,3);
  hero(bx,by,46,{tilt:Math.atan(sl)*.8,lx:.8,ly:sl*.5,sq:s,smile:t>1,blink:blink(t)});T('Illustrative curve',1840,1052,26,{al:'right',c:'#6e6e73',w:400})}
function s4(t){bg(Y);const cx=1330,by=850,k=.0021,U=x=>by-k*(x-cx)**2,d=Math.max(0,t-.25),am=480*Math.exp(-d*1.15),x=cx-am*Math.cos(d*4.2),n=Math.max(1,Math.round(mix(4,2,0)+(x-850)/960*10));
  const B=[];for(let q=cx-520;q<=cx+520;q+=10)B.push([q,U(q)]);g.fillStyle='#ffe14d';g.beginPath();B.forEach(p=>g.lineTo(...p));g.fill();line(B,K,16);
  line([[cx-540,960],[cx+540,960]],K,5);T('units per box',cx,1016,38,{al:'center',c:K});g.save();g.translate(cx-590,640);g.rotate(-Math.PI/2);T('cost',0,0,38,{al:'center',c:K});g.restore();
  const sv=U(x),ang=Math.atan(-2*k*(x-cx)*-1),na=Math.atan(2*k*(x-cx));
  hero(x-Math.sin(-na)*0,sv-6,62,{c:K,tilt:-na*.9,lx:Math.sin(d*4.2)*(am>40?1:0),ly:.1,blink:blink(t),smile:t>3,sq:t>3.5?bsq(t)*1.2:0});
  if(t>3){const p=pr(t,3,.4);line([[cx,by+18],[cx,by+18+(960-by-18)*oC(p)]],C,8,[2,16]);burst(cx,by-90,t-3,20,[K,C,W],330,7)}
  // the box: its grid follows the ball
  const fr=(x-850)/960,cols=Math.round(mix(1.6,5.4,cl(fr))),rows=Math.max(1,cols-1),u=82,w=cols*u+36,h=rows*u+36,X=430,G=960,j=sq(t,Math.floor(t*4)/4)*0;
  rr(X-w/2,G-h,w,h,14,K);for(let a=0;a<cols;a++)for(let b=0;b<rows;b++)rr(X-w/2+24+a*u,G-h+24+b*u,u-12,u-12,10,(a+b)%2?A:C);
  line([[120,960],[740,960]],K,5);T('Illustrative curve',1840,1052,26,{al:'right',c:'#8a7200',w:400});
  rise('The perfect box size',120,150,60,.1,t,{c:K,w:900});rise('40,000 products × 400 stores',120,212,42,.3,t,{c:'#5e4e00'});
  if(t>1.9){T(`€${Math.round(100*oC(pr(t,1.9,1.1)))}K`,110,410,185,{w:900,ls:-8,c:K});rise('saved per year (about)',122,490,54,3,t,{c:K})}}
let PTS=[];
function samplePts(){const o=new OffscreenCanvas(1920,1080),q=o.getContext('2d');q.font='900 560px ID';q.letterSpacing='6px';q.textAlign='center';q.fillText('1,000',960,640);const im=q.getImageData(0,0,1920,1080).data,all=[];let st=6;for(st=8;st<40;st+=.25){const l=[];for(let y=200;y<900;y+=st)for(let x=0;x<1920;x+=st)if(im[((y|0)*1920+(x|0))*4+3]>140)l.push([x,y]);if(l.length<=1000){while(l.length<1000)l.push(l[Math.floor(rnd(l.length)*l.length)]);PTS=l;return}}}
const SQL=[['SELECT',' store, SUM(units)'],['FROM',' sales'],['WHERE',' week = last_week'],['GROUP BY',' store']];
function s5(t){bg(K);const q='Which stores sold the most last week?',m=t>2.5;
  if(t<2.75){g.save();g.globalAlpha=1-pr(t,2.5,.22);const n=Math.floor(q.length*pr(t,.15,.75)),p=oB(pr(t,0,.35));g.save();g.translate(1700,170);g.scale(p,p);rr(-1010,0,1010,130,[48,48,10,48],W);T(q.slice(0,n)+(n<q.length?'|':''),-960,84,50,{c:K});g.restore();
    const b=oB(pr(t,1,.35));g.save();g.translate(330,400);g.scale(b,b);rr(0,0,1000,420,[10,48,48,48],D);let c=pr(t,1.1,1.1)*76;SQL.forEach((l,i)=>{const a=l[0].slice(0,Math.max(0,c));c-=l[0].length;const e=l[1].slice(0,Math.max(0,c));c-=l[1].length;T(a,56,96+i*88,56,{c:A,w:900});T(e,56+tw(l[0],56,900)+12,96+i*88,56)});g.restore();g.restore()}
  if(!m)hero(200,800-(t>1?bop(t,34):0),84,{sq:sq(t,.05)+(t>1?bsq(t):0),lx:.9,ly:t<1?-.7:-.2,blink:blink(t)});
  if(m){const a=t-2.5;for(let i=0;i<1000;i++){const c=i%50,r=Math.floor(i/50),gx=176+c*32,gy=250+r*32,de=rnd(i)*.25,p=oB(cl((a-de)/.55)),p2=io(cl((a-1.25-rnd(i+7)*.3)/.65));let x=mix(200,gx,p),y=mix(716,gy,p);const[sx,sy]=PTS[(i*379)%1000];x=mix(x,sx,p2);y=mix(y,sy,p2)+Math.sin(t*5+sx*.01)*5*p2;const w=1+.5*Math.max(0,Math.sin(a*9-c*.16-r*.1))*(1-p2);dot(x,y,mix(9,8.6,p2)*w,[A,Y,C][i%3])}
    if(t<4.2)T('1 dot = 1 hour',960,1000,56,{al:'center',a:pr(t,3,.3)*(1-pr(t,3.8,.25))});
    rise('hours saved per year (about)',960,860,72,4.3,t,{al:'center'});rise('Colleagues ask in plain words, Databricks Genie answers',960,935,42,4.6,t,{al:'center',c:M});
    }rise('A knowledge base for AI',120,120,60,.1,t<2.4||t>4?t:-1,{})}
function s6(t){bg(C);const X0=120,X1=1660,CU=860,h=io(pr(t,.1,2.9)),x=mix(X0,X1,h),w=q=>Math.sin(q/95)*24,c=q=>470+w(q),d=q=>150*io(cl((q-CU)/380)),p=q=>590+w(q)+d(q),cf=q=>590+w(q);
  g.fillStyle='rgba(0,0,0,.1)';if(x>CU)g.fillRect(CU,300,x-CU,560);line([[CU,300],[CU,860]],K,4,[6,14]);if(x>CU)T('pilot starts',CU+20,340,36,{c:K,a:pr(x,CU,60)});
  const P=(f,a,b)=>{const l=[];for(let q=a;q<=b;q+=8)l.push([q,f(q)]);return l};
  if(x>CU){g.fillStyle='rgba(255,214,10,.55)';g.beginPath();P(cf,CU,x).forEach(z=>g.lineTo(...z));P(p,CU,x).reverse().forEach(z=>g.lineTo(...z));g.fill();line(P(cf,CU,x),K,5,[4,16])}
  line(P(c,X0,x),W,12);line(P(p,X0,x),K,12);
  const b=t>3?bop(t,30):0;hero(x,c(x)-4-b,42,{c:W,glow:false,lx:.6,ly:t>2?.8:0,blink:blink(t+1)});hero(x,p(x)-4,42,{c:K,lx:.6,ly:t>2?-.5:0,smile:t>1.8,sq:t>3?bsq(t):0,blink:blink(t)});
  T('comparison stores',X0,c(X0)-78,38,{c:W,a:pr(t,.3,.3)});T('pilot stores',X0,p(X0)+74,38,{c:K,a:pr(t,.5,.3)});
  if(t>2.6){const q=pr(t,2.6,.4),x2=1560;T('less stock',1250,cf(1250)+88,52,{c:K,w:900,al:'center',s:oB(q)})}
  rise('Did it work? Prove it.',120,150,60,.1,t,{c:K,w:900});rise('Difference-in-differences, no significant impact on stockouts',120,212,42,.3,t,{c:'#4a1503'});
  if(t>2.4){T(`€${Math.round(10*oC(pr(t,2.4,1.1)))}K`,110,1010,190,{w:900,ls:-8,c:K});rise('estimated net gain per month',tw('€10K',190,900)+130,1005,54,3.5,t,{c:K})}
  T('Illustrative data',1840,1052,26,{al:'right',c:'#7a2a10',w:400});if(t>3.5)burst(320,930,t-3.5,18,[K,Y,W],380,5)}
function pin(x,y,s,c,l,t){if(s<=0)return;g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(0,4,34,10,0,0,TAU);g.fill();rr(-105,-150,210,92,46,c);g.fillStyle=c;g.beginPath();g.moveTo(-26,-62);g.lineTo(26,-62);g.lineTo(0,0);g.fill();T(l,0,-86,52,{al:'center',c:K,w:900});g.restore()}
function s7(t){bg('#0c0c0d');const z=1+.05*t,sh=io(pr(t,2.3,.7));
  g.save();g.translate(960+sh*420,560);g.rotate(-.16+t*.012);g.scale(z,z);g.lineCap='round';
  for(let i=-16;i<17;i++){line([[i*120+rnd(i+40)*50,-1200],[i*120+rnd(i+90)*50,1200]],'#232325',i%5?9:24);line([[-1900,i*110+rnd(i+140)*40],[1900,i*110+rnd(i+190)*40]],'#232325',i%4?9:24)}
  for(let i=0;i<26;i++)rr(Math.round(rnd(i)*24-12)*120+58,Math.round(rnd(i+33)*14-7)*110+50,62,52,8,'#19191b');
  const R=[[-1900,420],[-600,300],[-120,60],[300,-60],[1900,-420]];line(R,'#3a2a10',46);line(R,'#7a4d08',30);
  g.restore();
  g.save();g.translate(sh*420,0);const pins=[[960,640,'€1.629',A,1],[1330,420,'€1.639',W,1.5],[590,470,'€1.659',W,2]];
  pins.forEach(([x,y,l,c,a],i)=>{const p=pr(t,a-.25,.25),q=t<a?iC(p):1;if(p>0){const s=sq(t,a);g.save();g.translate(x,y);g.scale(1+s*.6,1-s*.6);if(i==2)g.globalAlpha=1-sh;pin(0,mix(-700,0,q),i?1:1.35,c,l,t);g.restore();const e=pr(t,a,.6);if(e>0&&e<1){g.strokeStyle=c;g.globalAlpha=1-e;g.lineWidth=5;g.beginPath();g.ellipse(x,y,30+130*e,12+45*e,0,0,TAU);g.stroke();g.globalAlpha=1}}});
  const hy=640-150*1.35-0;let bx=960,by=hy-(t>1.2?bop(t,40):0);if(t<1)by=mix(700,hy,0)-0,[bx,by]=arc(pr(t,.2,.8),500,900,960,hy,300);if(t<.2)[bx,by]=[500,900];hero(bx,by,48,{sq:sq(t,1)+(t>1.2?bsq(t):0),blink:blink(t),smile:t>1,lx:t<1?.7:0,ly:.2});g.restore();
  if(sh>0){const G=g.createLinearGradient(0,0,1250,0);G.addColorStop(0,`rgba(12,12,13,${sh})`);G.addColorStop(.7,`rgba(12,12,13,${.92*sh})`);G.addColorStop(1,'rgba(12,12,13,0)');g.fillStyle=G;g.fillRect(0,0,1250,1080)}
  if(t<2.6){g.save();g.globalAlpha=1-pr(t,2.3,.25);const p=oB(pr(t,.1,.35));g.translate(960,120);g.scale(p,p);rr(-520,0,1040,120,60,W);T('Cheapest diesel near Matosinhos?',0,79,56,{al:'center',c:K});g.restore()}
  if(t>2.4){rise('A live AI agent for fuel prices',120,150,60,2.5,t);rise('Every number checked against official data',120,212,42,2.7,t,{c:M});
    T(`${Math.round(95*oC(pr(t,2.8,1.2)))}%`,105,500,290,{w:900,ls:-13,c:A});
    for(let i=0;i<39;i++){const x=124+(i%13)*62,y=580+Math.floor(i/13)*62,p=oB(pr(t,2.9+i*.027,.25));if(p>0){const ok=i<37;g.save();g.translate(x+24,y+24);g.scale(p,p);rr(-24,-24,48,48,12,ok?A:null,ok?null:'#6e6e73',5);if(ok)line([[-11,1],[-3,10],[12,-9]],K,6);g.restore()}}
    rise('37 of 39 test questions pass',120,840,54,4,t);rise('€0 hosting · RAG · MCP server',120,905,42,4.3,t,{c:M})}}
function s8(t){bg(W);const S=74,X0=1010,Y0=170,rem=[];for(let i=0;i<100;i++)rem.push([rnd(i*3.3+2),i]);rem.sort((a,b)=>a[0]-b[0]);const R=new Map();
  // the 29 boxes that leave are the top ones: a real 29 of 100
  for(let i=0;i<29;i++)R.set(i,1+(i%10)*.03+Math.floor(i/10)*.17);
  line([[X0-60,Y0+10*S+6],[X0+10*S+50,Y0+10*S+6]],K,8);
  for(const i of [...Array(71).keys()].map(i=>i+29).concat([...Array(29).keys()])){const c=i%10,r=Math.floor(i/10),x=X0+c*S,y=Y0+r*S,a=pr(t,-.35+(9-r)*.05+c*.012,.35);if(a<=0)continue;let ox=0,oy=(1-oC(a))*-700,ro=0,al=1;if(R.has(i)&&t>R.get(i)){const e=t-R.get(i);ox=(240+rnd(i)*620)*e*(rnd(i+5)>.42?1:-1);oy=-(620+rnd(i+8)*420)*e+1900*e*e;ro=(rnd(i+3)-.5)*14*e}
    g.save();g.translate(x+S/2+ox,y+S/2+oy);g.rotate(ro);rr(-S/2+4,-S/2+4,S-8,S-8,10,R.has(i)?C:A);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(-7,-S/2+4,14,22);g.restore()}
  let x,y,s=0;const top=Y0+2.9*S;if(t<1){[x,y]=arc(pr(t,.3,.7),300,900,X0+1*S,Y0,260);if(t<.3){x=300;y=900}}else if(t<1.7){const p=(t-1)/.7;x=mix(X0+S,X0+9.4*S,p);y=mix(Y0+10,top,p)-Math.abs(Math.sin(p*Math.PI*3))*70}else{const p=pr(t,1.7,.5);x=X0+9.4*S;[x,y]=arc(p,X0+9.4*S,top,X0+5.5*S,Y0+3*S,160);if(p>=1){y-=bop(t-.2,50);s=bsq(t-.2)}}
  hero(x,y,54,{c:K,lx:t<1.7?.9:-.7,ly:.1,sq:s+sq(t,1),smile:t>1,blink:blink(t)});
  rise('From forecast to decision',120,150,60,.1,t,{c:K,w:900});rise('30,490 daily series, open source',120,212,42,.3,t,{c:'#6e6e73'});
  if(t>1){T(`−${Math.round(29*oC(pr(t,1,.9)))}%`,100,560,290,{w:900,ls:-13,c:K});rise('stock needed',122,650,64,1.6,t,{c:K});rise('Same 95% fill rate',122,725,48,1.8,t,{c:'#6e6e73'})}}
function s9(t){bg(A);const r=[130,58,50,44],xs=[1310,1060,910,775];rise('Mentoring juniors,',960,330,150,0,t,{al:'center',c:K,w:900,st:.1});rise('every day.',960,490,150,.3,t,{al:'center',c:K,w:900});
  line([[0,900],[1920,900]],K,8);xs.forEach((x,i)=>{const d=i*.0625,q=t-d,X=mix(x-620,x,oC(pr(t,-.4,1.3)));hero(X,896-bop(q,i?95:130),r[i],{c:K,sq:bsq(q),lx:i?.7:-.7,ly:i?-.5:.3,smile:!i||t>1,blink:blink(t+i*.6)})})}
const LP=[];function s10(t){bg(K);const cx=960,cy=460,z=t<3.45?1:1-iC(pr(t,3.45,.5)),it=[];
  [330,520,760].forEach(R=>{g.strokeStyle='#1d1d1f';g.lineWidth=3;g.beginPath();g.ellipse(cx,cy,R*z*1.05,R*.46*z,0,0,TAU);g.stroke()});
  LOGOS.forEach((l,i)=>{const ring=i<4?0:i<10?1:2,n=[4,6,8][ring],k=i-[0,4,10][ring],R=[330,520,760][ring]*1.05,a=k/n*TAU+t*[1.1,-.75,.55][ring]+ring,p=oB(pr(t,.05+i*.0625,.4));it.push({l,x:cx+Math.cos(a)*R*p*z,y:cy+Math.sin(a)*R*.438*p*z,s:p*z*mix(.72,1.18,(Math.sin(a)+1)/2),d:Math.sin(a)})});
  const lg=o=>{if(o.s<=0)return;g.save();g.translate(o.x,o.y);g.scale(o.s,o.s);g.globalAlpha=mix(.5,1,(o.d+1)/2);dot(0,0,62,D);g.save();g.scale(2.75,2.75);g.translate(-12,-12);o.l.p.forEach(P=>{if(o.l.stroke){g.strokeStyle=W;g.lineWidth=2;g.stroke(P)}else{g.fillStyle=W;g.fill(P)}});g.restore();T(o.l.n,0,96,28,{al:'center',c:'#c7c7cc',ls:0});g.restore()};
  it.sort((a,b)=>a.d-b.d);it.filter(o=>o.d<0).forEach(lg);hero(cx,cy+95-bop(t,26),95*mix(1,.5,1-z),{sq:bsq(t),lx:Math.cos(t*1.6)*.8,ly:Math.sin(t*1.6)*.5,blink:blink(t),smile:true});it.filter(o=>o.d>=0).forEach(lg);
  rise('The toolkit',960,1035,84,.1,t<3.4?t:-1,{al:'center',w:900})}
function s11(t){bg(K);const G=g.createRadialGradient(960,560,50,960,560,950);G.addColorStop(0,`rgba(255,106,61,${.2*pr(t,1,1)})`);G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,0,1920,1080);
  const B=500;[...NAME].forEach((ch,i)=>{const p=pr(t,.02+i*.035,.45);if(p>0)T(ch,NX+tw(NAME.slice(0,i),NS,900),B+(1-oB(p))*140,NS,{w:900,ls:0,a:cl(p*3)})});
  let y=t<1?mix(-200,B,iC(pr(t,.55,.45))):B,r=mix(70,30,oC(pr(t,.6,.6)));if(t>4&&t<4.5)y-=Math.sin(pr(t,4,.5)*Math.PI)*70;
  if(t>1){for(let i=0;i<120;i++){const d=t-1,a=-Math.PI/2+(rnd(i)-.5)*2.6,v=700+rnd(i+30)*900,x=PX+Math.cos(a)*v*d*.95,yy=B-30+Math.sin(a)*v*d+720*d*d;if(yy<1150){g.save();g.translate(x,yy);g.rotate(d*8*(rnd(i+60)-.5)+i);g.scale(1,Math.cos(d*9+i));rr(-9,-15,18,30,5,[A,Y,C,W][i%4]);g.restore()}}}
  if(t>1.4){const gr=g.createLinearGradient(420,0,1500,0);gr.addColorStop(0,Y);gr.addColorStop(.5,A);gr.addColorStop(1,C);g.save();const p=oE(pr(t,1.5,.7));g.beginPath();g.rect(0,B+40,1920,150);g.clip();g.font='900 100px ID';g.letterSpacing='-3px';g.textAlign='center';g.fillStyle=gr;g.fillText('Models people actually use.',960,B+145+(1-p)*140);g.restore()}
  const p=oB(pr(t,2.5,.45));if(p>0){const w=tw('pedro-rosado.github.io',58)+110;g.save();g.translate(960,810);g.scale(p,p);rr(-w/2,-60,w,116,58,A);T('pedro-rosado.github.io',0,18,58,{al:'center',c:K});g.restore()}
  rise('linkedin.com/in/pedromsrosado',960,955,42,3,t,{al:'center',c:M});
  hero(PX,y,r,{sq:sq(t,1)+sq(t,4.5),eyes:t<1?1:cl(pr(t,3.6,.3)),wink:t>4.9&&t<5.25?Math.sin(pr(t,4.9,.35)*Math.PI):0,smile:t>4})}
// ---------- timeline: [scene, start, iris centre of the cut INTO the next scene] ----------
const TL=[[s1,0,()=>[PX,BASE-60]],[s2,6,()=>[770,244]],[s3,14,()=>[1720,FX(1720)-50]],[s4,20,()=>[1330,790]],[s5,26,()=>[960,540]],[s6,32,()=>[1660,700]],[s7,38,()=>[1380,390]],[s8,44,()=>[1417,340]],[s9,48,()=>[1310,760]],[s10,50,()=>[960,460]],[s11,54,null]],END=60,IR=.4;
function draw(t){let i=TL.length-1;while(t<TL[i][1])i--;const [f,s,c]=TL[i];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.save();f(t-s);g.restore();
  const nx=TL[i+1];if(nx&&t>nx[1]-IR){const p=(t-nx[1]+IR)/IR,[x,y]=c();const R=2250*p**2.4;g.save();g.beginPath();g.arc(x,y,R,0,TAU);g.clip();nx[0](t-nx[1]);g.restore()}
  if(t>END-.35){g.fillStyle=`rgba(0,0,0,${pr(t,END-.35,.33)*0})`;g.fillRect(0,0,1920,1080)}}
window.ready=(async()=>{await Promise.all([400,700,900].map(w=>document.fonts.load(`${w} 60px ID`,'Aé€−')));NW=tw(NAME,NS,900);NX=960-(NW+70)/2;PX=NX+NW+36;LOGOS.forEach(l=>l.p=l.d.map(d=>new Path2D(d)));samplePts();draw(0);return true})();
window.frame=(t,q)=>{draw(t);return cv.toDataURL('image/jpeg',q??.95)};
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function l(){draw(((performance.now()-s)/1000)%END);requestAnimationFrame(l)})()});
