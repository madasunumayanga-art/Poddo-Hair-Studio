// "Last Ferry" — 12 s, 24 fps. Adapted from style 503 (wet streets at night):
// a mirrored camera feeds a puddle and the harbour water; the headlamp becomes a ferry's windows.
#include "film.hpp"
#include <cstring>
constexpr V amber{1,.62,.24},aqua{.05,1,.82},cherry{1,.027,.013},blue{.19,.61,.86};
constexpr float EYE=.42f,HORIZ=.46f,LENS=.98f,DECK_END=11.f,K=1.f,DECK_HALF=7.f,R_WHEEL=.34f;
constexpr float T_HIT=7.9f,X_STOP=.2f,X_START=5.6f,T_ENTER=4.3f;

// ---------- timeline ----------
static float FX0=1.2f;
struct Ferry{V pos;float th;};
static Ferry ferryAt(float t){
 V p{FX0,0,33.f};float th=0;
 for(float u=0;u<t;u+=1/120.f){
  th=PI*S(6.2f,9.6f,u);
  float v=u<9.f?5.6f*(1-.8f*S(3.5f,7.f,u)):(1.2f+6.5f*S(9.f,12.f,u));
  p+=V(sinf(th),0,cosf(th))*(v/120.f);
 }
 th=PI*S(6.2f,9.6f,t);
 return {p,th};
}
static float wheelX(float t){
 if(t<T_ENTER)return X_START+3;
 float u=sat((t-T_ENTER)/(T_HIT-T_ENTER));
 float x=X_START-(X_START-X_STOP)*(2*u-u*u);
 if(t>T_HIT){float a=t-T_HIT;x+=.035f*expf(-a*7)*sinf(a*22);}
 return x;
}
static float wheelLean(float t){
 float a=t-T_HIT;
 if(t<T_HIT-1.2f)return 0;
 float pre=S(T_HIT-1.2f,T_HIT,t)*.02f*sinf(t*13);
 if(a<0)return pre;
 return .045f*expf(-a*.5f)*sinf(a*5.5f)+.055f*S(0,1.2f,a);
}
struct Ev{float x,z,t0,amp;};
static vector<Ev> ev;
static void buildEvents(){
 for(int k=0;k<18;k++){
  Ev e{-2.1f+4.4f*hash1(k*7+3),2.1f+5.8f*hash1(k*11+5),.3f+k*.71f+.3f*hash1(k*5+1),.55f+.45f*hash1(k*3+9)};
  ev.push_back(e);
 }
 for(float t=T_ENTER;t<T_HIT;t+=.09f){
  float x=wheelX(t);float v=1-sat((t-T_ENTER)/(T_HIT-T_ENTER));
  if(fabsf(x)<3.6f)ev.push_back({x,3.4f,t,.35f+.5f*v});
 }
 ev.push_back({X_STOP,3.4f,T_HIT,2.1f});
 ev.push_back({X_STOP-.1f,3.45f,T_HIT+.35f,.9f});
}
static void ripple(float x,float z,float t,float &dx,float &dy){
 for(auto &e:ev){
  float age=t-e.t0;if(age<0||age>2.6f)continue;
  float ex=x-e.x,ez=z-e.z;if(fabsf(ex)>2.4f||fabsf(ez)>2.4f)continue;
  float dist=sqrtf(ex*ex+ez*ez+1e-5f),d=dist-.8f*age;
  if(fabsf(d)>.3f)continue;
  float sl=e.amp*.012f*sinf(d*62)*expf(-sq(d/.085f))*expf(-age*1.25f)*S(0,.05f,age)/(1+dist*1.5f);
  dx+=ex/dist*sl;dy+=ez/dist*sl;
 }
}

// ---------- scene ----------
struct Cam{V eye;};
static Cam camAt(float t){
 float e=S(0,12,t);
 return {{-.15f+.35f*e+.03f*sinf(t*.9f),EYE+.015f*sinf(t*1.3f),.95f*e}};
}
struct Lamp{V p;float I;};
static const Lamp lamps[]={{{-3.4f,3.4f,6.2f},1.f},{{4.4f,3.4f,8.6f},.8f},{{-5.0f,3.4f,10.2f},.6f}};

static V skyAt(const Frame &f,int y){
 float e=(f.cy-y)/f.focal; // elevation proxy
 float g=expf(-fabsf(e)*5.5f);
 return V(.0035f,.006f,.014f)*(1+3*sat(e))+V(.03f,.05f,.075f)*g*.55f;
}
static void clearFrame(Frame &f){
 for(int y=0;y<f.h;y++){V c=skyAt(f,y);for(int x=0;x<f.w;x++){f.c[y*f.w+x]=c;f.depth[y*f.w+x]=1e9f;}}
}
static void drawFerry(Frame &f,float t){
 Ferry s=ferryAt(t);
 V fw{sinf(s.th),0,cosf(s.th)},rt{cosf(s.th),0,-sinf(s.th)};
 auto P=[&](float lx,float ly,float lz){return s.pos+rt*(lx*K)+Y*(ly*K)+fw*(lz*K);};
 auto box=[&](float cx,float cy,float cz,float ex,float ey,float ez,V col){
  f.cube(P(cx,cy,cz),rt*(ex*K),Y*(ey*K),fw*(ez*K),col,col*1.5f,col,col*.6f);
 };
 V hull{.012f,.014f,.017f},white{.075f,.08f,.09f},dk{.02f,.022f,.026f};
 box(0,.55f,0,4.1f,.9f,18.f,hull);          // hull above the water line
 box(0,1.85f,-.5f,3.5f,.5f,15.f,white);     // main cabin block
 box(0,3.05f,-1.f,3.f,.6f,10.5f,white);     // upper deck
 box(0,4.1f,2.f,1.8f,.55f,3.5f,white*1.1f); // wheelhouse
 box(0,5.1f,-3.f,.5f,.7f,1.f,dk);           // funnel
 f.line(P(0,4.7f,0),P(0,7.8f,0),.07f,dk);   // mast
 // windows: warm cabin rows on both beams
 auto win=[&](float side,float y,float z,float hw,float hh,float wall,V col){
  f.face(P(side*wall,y,z),fw*(hw*K),Y*(hh*K),col);
 };
 RNG rn{77};
 for(int sd=-1;sd<=1;sd+=2){
  for(float z=-14.f;z<=13.f;z+=2.1f)if(rn()>.12f)win(sd,1.85f,z-.5f,.72f,.26f,3.52f,V(1.f,.76f,.4f)*(4.f+rn()*1.5f));
  for(float z=-9.f;z<=8.f;z+=1.95f)if(rn()>.1f)win(sd,3.05f,z-1.f,.65f,.24f,3.02f,V(1.f,.8f,.46f)*(4.4f+rn()*1.5f));
  for(float z=1.f;z<=4.f;z+=1.f)win(sd,4.15f,z+.5f,.4f,.22f,1.82f,V(1.f,.95f,.7f)*4.f);
 }
 // end windows (visible when it faces us or leaves us)
 for(int e=-1;e<=1;e+=2){
  float zc=e>0?14.7f:-15.7f;
  for(float x=-2.7f;x<=2.8f;x+=1.1f)f.face(P(x,1.85f,zc+e*.02f),rt*(.4f*K),Y*(.25f*K),V(1.f,.76f,.4f)*2.4f);
  for(float x=-1.2f;x<=1.3f;x+=.8f)f.face(P(x,4.15f,e>0?5.55f:-1.55f),rt*(.28f*K),Y*(.2f*K),V(1.f,.95f,.7f)*3.5f);
  f.ball(P(0,2.9f,e*9.4f),V(.2f,0,0),V(0,.2f,0),V(0,0,.2f),[&](V,V){return V(1,.95f,.85f)*9.f;},8,6);
 }
 // navigation lights
 auto orb=[&](V p,float r,V c){r*=K;f.ball(p,V(r,0,0),V(0,r,0),V(0,0,r),[&](V,V){return c;},8,6);};
 orb(P(0,7.9f,0),.18f,V(1,.95f,.85f)*14.f);
 orb(P(-3.7f,3.6f,7.f),.2f,cherry*18.f);
 orb(P(3.7f,3.6f,7.f),.2f,aqua*14.f);
 orb(P(-3.7f,3.6f,-7.f),.2f,cherry*18.f);
 orb(P(3.7f,3.6f,-7.f),.2f,aqua*14.f);
 orb(P(0,3.1f,-9.f),.2f,V(1,.95f,.85f)*14.f);
 // deck floods
 for(float z=-12.f;z<=12.f;z+=6.f)for(int sd=-1;sd<=1;sd+=2)orb(P(sd*3.1f,4.1f,z),.12f,V(1.f,.9f,.7f)*7.f);
}
static void drawFarShore(Frame &f){
 RNG rn{4242};
 for(int i=0;i<140;i++){
  float x=rn(-230,230),y=rn(.4f,7.f);
  V c=i%7==0?cherry*5.f:i%5==0?aqua*3.5f:V(1.f,.8f,.5f)*rn(3.f,6.f);
  float r=rn(.3f,.7f);
  f.ball(V(x,y,300.f),V(r,0,0),V(0,r,0),V(0,0,r),[&](V,V){return c;},6,4);
 }
 // low dark headland
 f.quad(V(-420,0,320),V(420,0,320),V(420,9,320),V(-420,9,320),V(.003f,.005f,.008f));
}
static void drawPier(Frame &f){
 // rail posts along the pier edge, bollard lamps
 for(float x=-DECK_HALF;x<=DECK_HALF+.01f;x+=2.f){
  V c(.025f,.02f,.017f);
  f.cube(V(x,.5f,DECK_END),V(.06f,0,0),V(0,.5f,0),V(0,0,.06f),c,c*1.4f,c,c*.6f);
 }
 f.line(V(-DECK_HALF,.9f,DECK_END),V(DECK_HALF,.9f,DECK_END),.012f,V(.04f,.035f,.03f));
 for(auto &l:lamps){
  V c(.03f,.03f,.034f);
  f.cube(V(l.p.x,l.p.y*.5f,l.p.z),V(.05f,0,0),V(0,l.p.y*.5f,0),V(0,0,.05f),c,c*2.f,c,c*.5f);
  f.ball(l.p,V(.17f,0,0),V(0,.12f,0),V(0,0,.17f),[&](V,V){return amber*(13.f*l.I);},10,6);
 }
 // the bollard that stops the wheel
 V c(.09f,.065f,.045f);
 f.cube(V(X_STOP-R_WHEEL-.1f+.0f,.28f,3.4f),V(.1f,0,0),V(0,.28f,0),V(0,0,.1f),c,c*3.2f,c*1.6f,c*.7f);
}
static void drawWheel(Frame &f,float t){
 float x=wheelX(t),phi=wheelLean(t);
 V v(0,cosf(phi),sinf(phi)),n(0,-sinf(phi),cosf(phi));
 V C(x,R_WHEEL*cosf(phi)+.02f,3.4f+R_WHEEL*sinf(phi));
 float alpha=(X_START+3-x)/R_WHEEL;
 auto rimPt=[&](float a,float k){return C+(X*cosf(a)+v*sinf(a))*(R_WHEEL*k);};
 V lamp=lamps[0].p;
 auto lit=[&](V p,V nrm,float base,float amt){
  V l=norm(lamp-p);float d=max(0.f,dot(nrm,l));
  return V(base)+amber*(amt*d);
 };
 int N=56;
 for(int i=0;i<N;i++){
  float a0=alpha+TAU*i/N,a1=alpha+TAU*(i+1)/N;
  V p0=rimPt(a0,1.f),p1=rimPt(a1,1.f);
  V nr=norm(p0-C);
  f.line(p0,p1,.026f,lit(p0,nr,.012f,.08f));        // tyre
  f.line(rimPt(a0,.93f),rimPt(a1,.93f),.008f,V(.3f,.32f,.35f)*(.25f+.75f*max(0.f,dot(nr,norm(lamp-p0))))); // rim
 }
 for(int i=0;i<28;i++){
  float a=alpha+TAU*i/28;
  float gl=powf(.5f+.5f*cosf(a*2+1.3f),6.f);
  f.line(C+n*.012f*((i&1)?1:-1),rimPt(a,.93f),.0035f,V(.35f,.37f,.4f)*(.22f+.1f*gl)+amber*(.7f*gl));
 }
 f.ball(C,V(.04f,0,0),V(0,.04f,0),V(0,0,.05f),[&](V,V){return V(.1f,.1f,.11f);},8,6);
}
static void renderWorld(Frame &f,float t){
 clearFrame(f);
 drawFarShore(f);
 drawFerry(f,t);
 drawPier(f);
 drawWheel(f,t);
 for(int k=0;k<f.w*f.h;k++){
  float d=f.depth[k];if(d>1e8f)continue;
  float fog=1-expf(-.0042f*d);
  f.c[k]=mix(f.c[k],V(.012f,.022f,.036f),fog);
 }
}

// ---------- compositor ----------
struct Film{
 int w,h,W,H;Frame r,m;
 Film(int w,int h):w(w),h(h),W(w*2),H(h*2),r(W,H),m(W,H){}
 void setup(Frame &b,V eye){b.eye=eye;b.dir=Z;b.up=Y;b.rt=X;b.cx=W*.5f;b.cy=H*HORIZ;b.focal=LENS*W;}
 V ground(int i,int j,float t,V eye,float cosv,float &depthOut){
  Frame &f=r;
  V ray=f.ray(i+.5f,j+.5f);
  float tt=-eye.y/ray.y;depthOut=tt;
  V p=eye+ray*tt;
  float view=sat(-ray.y/len(ray)),fres=.02f+.98f*f5(1-view);
  float mX=i,mY=2*f.cy-j-1;
  bool deck=p.z<DECK_END&&fabsf(p.x)<DECK_HALF&&p.z>.0f;
  if(!deck){
   // harbour water: long slow swell, strong vertical smear of every light
   float dx=0,dy=0,zz=min(p.z,400.f);
   float n1=n2(p.x*.55f+t*.22f,zz*1.3f-t*.4f)-.5f,n3=n2(p.x*2.1f-t*.3f,zz*3.9f+t*.5f)-.5f;
   dx=(n1*.006f+n3*.0035f);dy=(n1*.004f+n3*.003f)*(1+zz*.03f);
   mX+=dx*W;mY+=dy*W*.3f;
   float spread=W*(.0012f+.00004f*min(zz,120.f));
   V spec{};
   for(int q=0;q<7;q++)spec+=m.sample(mX+(q%2?1:-1)*W*.0016f,mY+(q-3)*spread)*(1/7.f);
   V base(.0015f,.0035f,.0055f);
   return mix(base,spec,sat(fres*.9f+.05f));
  }
  float x=p.x,z=p.z;
  float row=floorf(z/.16f),dz=fr(z/.16f),edge=min(dz,1-dz)*.16f;
  float gap=1-S(.004f,.012f,edge);
  float bt=.55f+.9f*h2(int(row),3);
  float sx=fr((x+h2(int(row),7)*2.4f)/2.4f)*2.4f,seam=1-S(.004f,.011f,min(sx,2.4f-sx));
  float grain=n2(x*38,z*5.5f+row*3.1f),grit=n2(x*140,z*130);
  float base=bt*(.22f+.55f*grain)*(1-.8f*max(gap,seam))*(.8f+.4f*grit);
  // puddles
  float blob=1.15f-sqrtf(sq((x-.2f)/5.6f)+sq((z-5.8f)/5.4f));
  blob+=.38f*(fb(x*.75f,z*.8f,4)-.45f);
  float pool=S(.0f,.2f,blob);
  pool=max(pool,.85f*S(.58f,.66f,fb(x*.7f+8,z*.9f,4))*S(13.f,9.f,z));
  float dxr=0,dyr=0;
  if(pool>.05f)ripple(x,z,t,dxr,dyr);
  float rough=(.0055f+.03f*(1-pool))*(.6f+grain);
  float dxn=(grain-.5f)*rough*.8f,dyn=(grit-.5f)*rough*1.6f;
  mX+=(dxn+dxr*pool)*W*1.7f;mY+=(dyn+dyr*pool)*W*1.4f;
  // light from sodium lamps
  V diff(.0045f,.007f,.010f);
  for(auto &l:lamps){
   V d=l.p-p;float d2=dot(d,d);
   diff+=amber*(l.I*2.2f*l.p.y/(powf(d2+1.5f,1.5f)));
  }
  // dark contact under wheel and bollard
  float wx=wheelX(t);
  diff*=1-.8f*bump((x-wx)*6.f)*bump((z-3.4f)*9.f)-.6f*bump((x-(X_STOP-R_WHEEL-.1f))*8.f)*bump((z-3.4f)*8.f);
  V colorBoard=V(.55f,.45f,.36f)*base*(1-.45f*pool)*(1-gap*.0f);
  V dif=diff*colorBoard*1.6f;
  float dx=rough*W*.22f,dy=rough*W*1.3f;
  V spec=m.sample(mX,mY)*.5f;
  for(int q=0;q<5;q++)spec+=m.sample(mX+(q%2?dx:-dx),mY+(q-2.1f)*dy*.45f)*.1f;
  float F=fres*(.11f+.86f*pool)*(1-.6f*max(gap,seam)*(1-pool));
  return dif*(1-F)+spec*F;
 }
 void print(Buffer &b,int f){
  Buffer blurred=b;blurred.blur(max(1,w/864));
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   float z=r.depth[2*x+2*y*W];
   float coc=clamp(.05f+.25f*S(40,200,z)+.25f*S(2.4f,.6f,z),.04f,.5f);
   b.c[x+y*w]=mix(b.c[x+y*w],blurred.c[x+y*w],coc);
  }
  b.glow(.17f,max(4,w/92),.25f);b.glow(.22f,max(6,w/22),.2f);b.glow(.15f,max(8,w/8),.15f);
  vector<unsigned char> o(w*h*3);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   float vig=1-.85f*sq(float(x)/w-.5f)-.6f*sq(float(y)/h-.51f);
   int k=x+w*y;V c=b.c[k]*vig;
   float grain=(hash1(k+67307u*f)+hash1(k*13u+9731u*f)-1)*.012f;
   V l=hi(c-V(.0025f),V(0));
   for(int n=0;n<3;n++){
    float z=l[n]*1.5f;
    float out=powf(sat(z*(2.47f*z+.085f)/(z*(2.39f*z+.761f)+.201f)),.493f);
    o[k*3+n]=int(255*sat(out+.01f+grain)+.5f);
   }
  }
  fwrite(o.data(),1,o.size(),stdout);
 }
 void expose(int fr_){
  float t=fr_/24.f;
  int passes=3;
  Buffer acc(W,H),accm(W,H);
  for(int p=0;p<passes;p++){
   float tt=t+.4f*((p+.5f)/passes-.5f)/24;
   Cam c=camAt(tt);
   setup(r,c.eye);setup(m,V(c.eye.x,-c.eye.y,c.eye.z));
   renderWorld(r,tt);renderWorld(m,tt);
   for(int k=0;k<W*H;k++){acc.c[k]+=r.c[k]*(1.f/passes);accm.c[k]+=m.c[k]*(1.f/passes);}
   if(p==passes/2)break_depth=r.depth; // keep mid-shutter depth
  }
  // note: r/m hold the last pass; use averaged colour for mirror lookup and the scene
  Cam c=camAt(t);setup(r,c.eye);
  r.depth=break_depth;
  swap(r.c,acc.c);swap(m.c,accm.c);
  Buffer b(w,h);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   int k=j*W+i;V col=r.c[k];
   if(j+.5f>r.cy){
    float d;V g=ground(i,j,t,c.eye,0,d);
    if(d<r.depth[k]){
     col=g;
     float fog=1-expf(-.0042f*d);col=mix(col,V(.012f,.022f,.036f),fog*fog);
    }
   }
   b(i/2,j/2)+=col*.25f;
  }
  print(b,fr_);
 }
 vector<float> break_depth;
};
int main(int argc,char **v){
 if(argc!=6)return 2;
 int w=atoi(v[2]),h=atoi(v[3]),first=atoi(v[4]),count=atoi(v[5]);
 buildEvents();
 Film film(w,h);
 for(int i=0;i<count;i++)film.expose(first+i);
 return 0;
}
