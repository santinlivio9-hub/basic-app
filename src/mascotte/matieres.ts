import { CanvasTexture, Color, DoubleSide, FrontSide, MeshStandardMaterial, SRGBColorSpace, Vector3, Vector4, type Texture } from 'three'

export const MOTIFS = ['uni', 'denim', 'camouflage', 'rayures', 'marin', 'cotes', 'cuir', 'fleurs', 'pois', 'poil', 'cheveux', 'peau', 'metal', 'spirale', 'raye-fin', 'vague', 'carreaux', 'tricot', 'leopard', 'flammes', 'etoiles', 'suede', 'bandes', 'centrale', 'manches',
  // Matières rares, pour les tenues exclusives : elles brillent, changent avec le regard ou s'éclairent.
  'or', 'holo', 'neon', 'paillettes', 'galaxie', 'ecailles', 'lave', 'feu', 'chrome', 'glace', 'gemme', 'fourrure', 'brocart', 'lumiere'] as const
export type Motif = (typeof MOTIFS)[number]
export const DETAILS = ['rien', 'zip', 'boutons', 'bande', 'cotes-jambe', 'costume', 'croise', 'lacets', 'treillis', 'lin', 'jean', 'teddy', 'panneaux', 'biker', 'poche', 'dechire', 'maillot'] as const
export type Detail = (typeof DETAILS)[number]

export interface Tissu {
  m?: Motif
  /** Une à quatre couleurs : fond, puis motifs, puis détail. */
  c: string[]
  d?: Detail
  /** Texte imprimé sur la poitrine. */
  imprime?: string
  /** Numéro : grand dans le dos, petit devant. Il prend la dernière couleur, bordé de la première. */
  numero?: string
  rug?: number
}
/** Horloge des matières animées (feu, néon, lave…), en secondes. À zéro, elles sont figées. */
export const HORLOGE = { value: 0 }
/** Coutures d'un vêtement : hauteur de l'ourlet, longueur des manches (0 sans manche). Pour un bas, `jambe`. */
export interface Coutures { bas: number; manche: number; jambe?: boolean }

const GLSL = /* glsl */ `
varying vec3 vRepos; varying float vBras;
varying float vCreux; uniform float uRug; uniform vec3 uCout; uniform vec3 uC[4]; uniform vec4 uCoupe; uniform sampler2D uImprime; uniform sampler2D uNumero; uniform vec3 uPieds; uniform float uEffort; uniform float uTemps;
float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float br(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return br(p)*.6+br(p*2.1+7.)*.28+br(p*4.3+3.)*.12; }
float trait(float d, float e){ float w=fwidth(d)+1e-5; return 1.-smoothstep(e-w,e+w,abs(d)); }
float net(float d, float w){ return 1.-smoothstep(-w,w,d); }
float dedans(float d){ float w=fwidth(d)+1e-5; return 1.-smoothstep(-w,w,d); }
vec3 teinte; vec3 lueur; float haut; float rugo; float metal; float tendu;
// Couture creusée, et point de fil le long d'une ligne.
void couture(float d, float ou){ ou*=tendu; float t=trait(d,.0011)*ou; haut-=2.4*t; teinte*=1.-.34*t; float b=exp(-abs(d)*420.)*ou; haut+=.35*b; }
void fil(float d, float a, vec3 c, float ou){ ou*=tendu; float w=fwidth(a/.0068); float t=trait(d,.00085)*ou*mix(smoothstep(.17,.26,abs(fract(a/.0068)-.5)),.6,smoothstep(.35,.9,w)); teinte=mix(teinte,c,t*.85); haut+=1.3*t; }
// Le motif suit la forme : autour du buste, de chaque manche, de chaque jambe, et depuis le sommet du crâne.
vec2 plat(vec3 p){ float s=abs(p.x), c=sign(p.x);
  if(p.y>1.2){
#if MOTIF == 20
    return vec2(atan(p.x,p.z)*.24,p.y);
#else
    vec3 q=p-vec3(0.,1.36,0.); float r=acos(clamp(q.y/length(q),-1.,1.))*.28; float a=atan(q.x,q.z); return r*vec2(sin(a),-cos(a));
#endif
  }
  vec2 d=vec2(s-.178,p.y-.925); float tr=dot(d,vec2(.766,.6428));
  if(vBras>.5) return vec2(c*(atan(tr,p.z)*.062+.31),-dot(d,vec2(.6428,-.766)));
  if(p.y<.5) return vec2(c*(atan(s-.107,p.z)*.09+.4),p.y);
  return vec2(atan(p.x,p.z)*.165,p.y); }
float pas(vec3 p){ return (fwidth(p.x)+fwidth(p.y)+fwidth(p.z))*.8; }
void habiller(vec3 p, vec3 base){
  teinte = base; lueur = vec3(0.); haut = 0.; rugo = .86; metal = 0.;
  // Bras levés, le tissu s'étire sous l'aisselle : fils et relief s'y effacent au lieu de baver.
  vec3 rx=dFdx(p), ry=dFdy(p), ex=dFdx(vViewPosition), ey=dFdy(vViewPosition);
  tendu = 1.-smoothstep(3.,10.,max(dot(ex,ex)/(dot(rx,rx)+1e-12),dot(ey,ey)/(dot(ry,ry)+1e-12)));
  float loinP = smoothstep(.0012,.0004,fwidth(p.x)+fwidth(p.y)+fwidth(p.z));
  float grain = br(p*430.)-.5;
#if MOTIF == 0
  { teinte *= .955+.09*fb(p*26.); haut = grain*.35*loinP; float mx=p.x*620.+p.z*620., my=p.y*760.; haut += .22*sin(mx+2.2*abs(sin(my*.5)))*smoothstep(1.4,.3,fwidth(my)+fwidth(mx)); }
#endif
#if MOTIF == 1
  { float f = br(vec3(p.x*260.,p.y*24.,p.z*260.)); teinte *= .8+.36*f*mix(.6,1.,loinP)+.1*fb(p*20.);
    float use = smoothstep(.10,.0,abs(abs(p.x)-.095))*smoothstep(0.,.06,p.z)*smoothstep(.2,.4,p.y)*smoothstep(.58,.46,p.y); teinte = mix(teinte, vec3(.62,.72,.84), use*.22); haut = f*.5; }
#endif
#if MOTIF == 2
  { vec3 q=vec3(p.x*1.,p.y*2.5,p.z*1.)+.018*vec3(br(p*30.),br(p*30.+9.),0.);
    float a=fb(q*9.+2.), b=fb(q*10.+31.), c=fb(q*13.+57.);
    teinte = mix(teinte,uC[1],dedans(.56-a)); teinte = mix(teinte,uC[2],dedans(.585-b)); teinte = mix(teinte,uC[3],dedans(.64-c)); teinte *= .96+.08*fb(p*30.); haut=grain*.35*loinP; }
#endif
#if MOTIF == 3
  { float s=sin(p.x*62.8/.8); teinte = mix(teinte,uC[1],dedans(-s*.012)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 4
  { float k=fract(p.y/.052); teinte = mix(teinte,uC[1],dedans((abs(k-.5)-.19)*.052)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 5
  { float a=atan(p.x,p.z)*42.; haut = sin(a)*2.2*smoothstep(.9,.2,fwidth(a)); teinte *= .9+.12*sin(a)*smoothstep(1.2,.3,fwidth(a)); }
#endif
#if MOTIF == 6
  { rugo=.42; haut = fb(p*120.)*.8; teinte *= .93+.12*fb(p*18.); }
#endif
#if MOTIF == 7
  { vec2 g=plat(p)*11.; vec2 i=floor(g); float w=pas(p)*11.; vec3 t=teinte;
    for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 k=i+vec2(a,b); vec2 o=vec2(h3(vec3(k,1.)),h3(vec3(k,2.))); vec2 d=g-k-.25-.5*o; float r=length(d); float an=atan(d.y,d.x)+o.x*6.; float f=r-(.27+.1*o.y)*(.62+.38*abs(cos(an*2.5)));
      t=mix(t, h3(vec3(k,3.))>.45?uC[1]:uC[2], net(f,w)); t=mix(t,uC[3],net(r-.075,w)); } teinte=t; haut=grain*.3*loinP; }
#endif
#if MOTIF == 8
  { vec2 g=plat(p)/.055; float w=pas(p)/.055; g.x+=.5*mod(floor(g.y),2.); teinte=mix(teinte,uC[1],net(length(fract(g)-.5)-.24,w)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 9
  { float f=br(vec3(p.x*150.,p.y*44.,p.z*150.)+3.*fb(p*8.)); haut=f*1.5; teinte*=.93+.1*f+.035*fb(p*14.); rugo=.94; }
#endif
#if MOTIF == 10
  { vec3 q=p-vec3(0.,1.36,0.); float a=atan(q.y+.12,q.x-.1); float f=br(vec3(length(q.xy)*8.,p.z*230.+9.*a,a*3.+p.y*4.)); haut=f*1.6; teinte*=.72+.6*f*f+.16*fb(p*13.); rugo=.56; }
#endif
#if MOTIF == 11
  { rugo=.62; haut=grain*.12*loinP; }
#endif
#if MOTIF == 12
  { rugo=.24; metal=1.; }
#endif
#if MOTIF == 13
  { vec2 q=p.xy-vec2(0.,.8); float a=atan(q.y,q.x)+length(q)*26.+fb(p*20.)*1.4; float k=fract(a/6.2832*3.); teinte=mix(mix(uC[0],uC[1],smoothstep(.0,.3,k)),mix(uC[2],uC[3],smoothstep(.66,.95,k)),smoothstep(.33,.6,k)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 14
  { float s=abs(fract(p.x/.042+.5)-.5)*.042; teinte=mix(teinte,uC[1],trait(s,.0016)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 15
  { vec2 g=plat(p)/.075; float w=pas(p)/.075*.05; g.x+=.5*mod(floor(g.y),2.); vec2 k=fract(g)-vec2(.5,0.); float r=length(k)*.05; float o=min(min(abs(r-.024),abs(r-.0165)),abs(r-.009)); teinte=mix(teinte,uC[2],net(o-.0011,w*.6)); haut=grain*.25*loinP; }
#endif

#if MOTIF == 16
  { vec2 g=plat(p)/.062; vec2 k=abs(fract(g)-.5); float w=pas(p)/.062; float a=net(k.x-.2,w), b=net(k.y-.2,w); teinte=mix(teinte,uC[1],.5*(a+b)); vec2 f=abs(fract(g+.5)-.5); teinte=mix(teinte,uC[2],.75*max(net(abs(f.x)-.028,w),net(abs(f.y)-.028,w))); teinte*=.95+.08*sin((p.x+p.y)*900.)*loinP; haut=grain*.4*loinP; }
#endif
#if MOTIF == 17
  { float a=atan(p.x,p.z)*.16; vec2 g=vec2(a,p.y)/vec2(.0105,.0085); float x=fract(g.x)-.5; float v=fract(g.y+abs(x)*1.3); float f=smoothstep(1.1,.25,fwidth(g.y)+fwidth(g.x)); float r=sin(v*3.1416)*(1.-smoothstep(.36,.5,abs(x)))*smoothstep(0.,.08,abs(x)); haut=r*3.2*f; teinte*=mix(.93,.78+.3*r,f); rugo=.93; }
#endif
#if MOTIF == 18
  { vec2 g=plat(p)*21.+.35*vec2(br(p*34.),br(p*34.+5.)), i=floor(g); float w=pas(p)*21.; vec3 t=teinte; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 k=i+vec2(a,b); vec2 o=vec2(h3(vec3(k,1.)),h3(vec3(k,2.))); vec2 d=g-k-.25-.5*o; float r=length(d*vec2(1.,1.2)), an=atan(d.y,d.x)+o.x*6.; float R=.3+.08*o.y; t=mix(t,uC[2],net(r-R*.62,w)); t=mix(t,uC[1],net(abs(r-R*.8)-.075,w)*smoothstep(-.5,-.2,sin(an*2.+o.y*9.))); } teinte=t; haut=grain*.5*loinP; rugo=.9; }
#endif
#if MOTIF == 19
  { float a=atan(p.x,p.z)*2.4; float h=(p.y-uCout.x)/.16; float f=fb(vec3(a*2.2,p.y*7.,1.))*.9+.45*abs(sin(a*4.+2.*br(vec3(a*3.,p.y*12.,4.)))); float w=.02+fwidth(h); teinte=mix(teinte,uC[1],1.-smoothstep(-w,w,h-f*1.25)); teinte=mix(teinte,uC[2],1.-smoothstep(-w,w,h-f*.82)); teinte=mix(teinte,uC[3],1.-smoothstep(-w,w,h-f*.42)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 20
  { vec2 g=plat(p)/.07; float w=pas(p)/.07; g.x+=.5*mod(floor(g.y),2.); vec2 q=fract(g)-.5; float r=length(q), t=abs(mod(atan(q.x,q.y)+.6283,1.2566)-.6283); float R=.3*.125*.5878/(.3*sin(t)+.125*sin(.6283-t)); float e=(r-R)*.8+.2; teinte=mix(teinte,uC[1],net(e-.2,w)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 21
  { haut=br(p*300.)*.7*loinP+fb(p*60.)*.5; teinte*=.88+.2*fb(p*22.); rugo=.97; }
#endif
  // Maillots, sur une robe longue : bras vaut 1 sur les manches, loinE est la distance depuis l'épaule.
  vec2 ep=vec2(abs(p.x)-.178,p.y-.925); float loinE=dot(ep,vec2(.6428,-.766)), trav=dot(ep,vec2(.766,.6428)); float bras=smoothstep(-.7,.7,(vBras-.5)/(fwidth(vBras)+1e-5));
#if MOTIF == 22
  { float a=mix(atan(p.x,p.z)*9.,atan(trav,p.z)*3.,bras); float k=cos(a); teinte=mix(teinte,uC[1],dedans(k*.02)); haut=grain*.3*loinP; }
#endif
#if MOTIF == 23
  { float x=abs(p.x), ici=1.-bras; teinte=mix(teinte,uC[2],dedans(x-.066)*ici); teinte=mix(teinte,uC[1],dedans(x-.052)*ici); haut=grain*.3*loinP; }
#endif
#if MOTIF == 24
  { teinte=mix(teinte,uC[1],bras); haut+=grain*.3*loinP; }
#endif
#if MOTIF >= 25
  vec3 N=normalize(vNormal), V=normalize(vViewPosition); float face=abs(dot(N,V));
#endif
#if MOTIF == 25
  { vec2 g=plat(p)*42., i=floor(g); float d1=9.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 k=i+vec2(a,b); vec2 d=g-k-vec2(h3(vec3(k,1.)),h3(vec3(k,2.))); d1=min(d1,dot(d,d)); }
    haut=min(1.,d1)*2.6*smoothstep(1.2,.3,pas(p)*42.); rugo=.25; metal=.8; teinte*=.98+.3*fb(p*22.); lueur=teinte*(.05+.2*pow(1.-face,2.)); }
#endif
#if MOTIF == 26
  { float k=face*1.5+p.y*2.1+.55*fb(p*6.5)+uTemps*.07; vec3 ir=.56+.44*cos(6.2832*(k+vec3(0.,.33,.67))); teinte=mix(uC[0],ir,.8); rugo=.2; metal=.5; lueur=ir*(.07+.16*pow(1.-face,2.)); haut=fb(p*90.)*.3; }
#endif
#if MOTIF == 27
  { vec2 g=plat(p)/.036; const vec2 S=vec2(1.,1.732); vec2 a=mod(g,S)-S*.5, b=mod(g-S*.5,S)-S*.5; vec2 q=dot(a,a)<dot(b,b)?a:b, id=g-q; vec2 z=abs(q); float d=.5-max(dot(z,S*.5),z.x); float w=pas(p)/.036; float l=net(d-.035,w); float hz=h3(vec3(floor(id*4.+.5),3.));
    float bat=.62+.38*sin(uTemps*1.7+hz*40.); vec3 c=mix(uC[1],uC[2],smoothstep(-.35,.35,sin(p.y*7.5+uTemps*.8))); float plein=step(.86,hz)*bat*smoothstep(.05,.11,d); float fin=smoothstep(.9,.25,w);
    teinte=mix(teinte,c*.35,l); lueur=c*(l*1.05*mix(.55,1.,fin)+plein*.7+.16*exp(-d*9.)); rugo=.42; haut=-l*.8; }
#endif
#if MOTIF == 28
  { vec2 g=plat(p)/.0112; float w=pas(p)/.0112; g.x+=.5*mod(floor(g.y),2.); vec2 i=floor(g), q=fract(g)-.5; float h1=h3(vec3(i,1.)), h2=h3(vec3(i,7.)), pres=smoothstep(1.1,.35,w); float on=mix(.8,net(length(q)-.45,w),pres);
    float ec=pow(.5+.5*sin(6.2832*(h1*3.+face*3.4+uTemps*(.12+.2*h2))),16.); teinte=mix(teinte*.3,mix(uC[0],uC[1],smoothstep(.25,.9,h2))*(.62+.62*h1),on); metal=.62*on; rugo=.24; lueur=mix(uC[1],vec3(1.),.55)*ec*on*1.1*mix(.35,1.,pres); haut=on*.8*pres; }
#endif
#if MOTIF == 29
  { float n=fb(p*5.5+vec3(0.,uTemps*.02,0.)), m=fb(p*9.+13.); vec3 neb=mix(uC[1],uC[2],smoothstep(.35,.68,m)); float v=smoothstep(.42,.75,n); teinte=mix(uC[0],neb,v*.85); lueur=neb*v*.34;
    for(int e=0;e<2;e++){ float t=e==0?.021:.05; vec2 g=plat(p)/t, i=floor(g); float w=pas(p)/t; float hh=h3(vec3(i,float(e)+4.)); vec2 o=.25+.5*vec2(h3(vec3(i,1.)),h3(vec3(i,2.))); vec2 q=fract(g)-o; float r=length(q); float R=e==0?.09:.075; float s=step(e==0?.62:.7,hh); float sc=.65+.35*sin(uTemps*2.+hh*60.);
      float br4=e==0?0.:exp(-abs(q.x)*38.)*exp(-abs(q.y)*7.)+exp(-abs(q.y)*38.)*exp(-abs(q.x)*7.); lueur+=mix(vec3(1.),uC[3],hh*.6)*s*sc*(net(r-R,w)+.7*br4); } rugo=.6; haut=grain*.2*loinP; }
#endif
#if MOTIF == 30
  { vec2 g=plat(p)/vec2(.04,.034); float w=pas(p)/.036; g.x+=.5*mod(floor(g.y),2.); vec2 q=fract(g)-vec2(.5,0.); float r=length(vec2(q.x,q.y-1.)); if(r>.71) r=length(vec2(abs(q.x)-.5,q.y)); float f=clamp(r/.71,0.,1.), net1=smoothstep(.9,.25,w);
    teinte=mix(uC[1],uC[0],smoothstep(.15,.95,f)); teinte*=1.-.62*smoothstep(.93,1.,f)*net1; teinte=mix(teinte,uC[2],.75*smoothstep(.72,.86,f)*(1.-smoothstep(.88,.95,f))*net1); haut=(2.6*f*f-3.*smoothstep(.94,1.,f))*net1; rugo=.34; metal=.38; }
#endif
#if MOTIF == 31
  { vec2 g=plat(p)*15.+.5*vec2(br(p*24.),br(p*24.+5.)), i=floor(g); float f1=9., f2=9.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 k=i+vec2(a,b); vec2 d=g-k-vec2(h3(vec3(k,1.)),h3(vec3(k,2.))); float r=length(d); if(r<f1){ f2=f1; f1=r; } else if(r<f2) f2=r; }
    float e=f2-f1, w=pas(p)*15.; float vie=.72+.28*sin(uTemps*1.3+fb(p*7.)*14.); float c=1.-smoothstep(.03,.15+w,e); teinte=uC[0]*(.55+.9*fb(p*40.)); lueur=mix(uC[1],uC[2],c*c)*(c*1.5+.34*exp(-e*6.))*vie; haut=2.4*smoothstep(0.,.22,e)+fb(p*110.)*.6; rugo=.8; teinte*=1.-.7*c; }
#endif
#if MOTIF == 32
  { float n=fb(vec3(p.x*15.,p.y*9.-uTemps*1.1,p.z*15.)); float k=smoothstep(.12,.95,.42*face+1.25*n-.22); vec3 c=mix(uC[0],uC[1],smoothstep(.1,.6,k)); c=mix(c,uC[2],smoothstep(.55,1.,k)); teinte=c*.25; lueur=c*(.62+.35*k); rugo=1.; }
#endif
#if MOTIF == 33
  { rugo=.15; metal=1.; vec2 g=plat(p); float j1=abs(fract(g.y/.13+.2)-.5)*.13, j2=abs(fract(g.x/.17+.5*mod(floor(g.y/.13+.2),2.))-.5)*.17; float d=min(.065-j1,.085-j2); teinte*=1.-.75*net(d-.0013,pas(p)); haut=-2.4*net(d-.0013,pas(p)); float l=net(abs(d-.0075)-.0011,pas(p))*step(.6,h3(vec3(floor(vec2(g.x/.17+.5*mod(floor(g.y/.13+.2),2.),g.y/.13+.2)),2.))); lueur=uC[1]*l*(1.+.35*sin(uTemps*2.4)); }
#endif
#if MOTIF == 34
  { vec3 g=p*19., i=floor(g); float f1=9., f2=9., id=0.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++) for(int c=-1;c<=1;c++){ vec3 k=i+vec3(a,b,c); vec3 d=g-k-vec3(h3(k+1.),h3(k+7.),h3(k+13.)); float r=dot(d,d); if(r<f1){ f2=f1; f1=r; id=h3(k+21.); } else if(r<f2) f2=r; }
    float e=sqrt(f2)-sqrt(f1); teinte=mix(uC[0],uC[1],id*.85); float ar=1.-smoothstep(.02,.09+pas(p)*12.,e); teinte=mix(teinte,uC[2],ar*.8); lueur=mix(uC[1],uC[2],id)*(.10+.42*pow(1.-face,2.4)+.18*ar); float ec=pow(.5+.5*sin(6.2832*(id*5.+face*2.6+uTemps*.1)),22.); lueur+=vec3(.75,.92,1.)*ec*.55; rugo=.12; metal=.12; haut=id*1.6; }
#endif
#if MOTIF == 35
  { float f=floor(face*7.+h3(floor(p*70.))*2.)/8.; teinte*=.55+.6*f; lueur=teinte*(.22+.7*pow(face,3.))+vec3(1.)*pow(.5+.5*sin(face*17.+p.x*90.+p.y*70.+uTemps*1.5),18.)*.65; rugo=.05; metal=.1; }
#endif
#if MOTIF == 36
  { float f=br(vec3(p.x*95.,p.y*30.,p.z*95.)+2.6*fb(p*11.)), g=br(vec3(p.x*210.,p.y*60.,p.z*210.)+4.*fb(p*9.)); teinte=mix(uC[1],uC[0],smoothstep(.12,.8,f*.7+g*.3))*(.82+.3*fb(p*9.)); haut=(f*2.6+g*1.2)*smoothstep(2.,.4,pas(p)*95.); rugo=1.; }
#endif
#if MOTIF == 37
  { vec2 g=plat(p)/.074; float w=pas(p)/.074; g.x+=.5*mod(floor(g.y),2.); vec2 q=fract(g)-.5; float r=length(q), an=atan(q.y,q.x); float fl=min(abs(r-(.2+.11*cos(an*4.)))-.022, r-.075-.03*cos(an*8.)); vec2 c=abs(q); float lo=abs(c.x+c.y-.62)-.014; vec2 k=.5-c; float pt=length(k)-.05; float d=min(min(fl,lo),pt); float o=net(d,w); teinte=mix(teinte*(.92+.12*sin((p.x+p.y)*700.)*loinP),uC[1],o); metal=.82*o; rugo=mix(.5,.3,o); haut=o*1.6; }
#endif
#if MOTIF == 38
  { vec3 c=mix(uC[0],uC[1],smoothstep(-.6,.6,sin(p.x*14.+p.y*5.+uTemps*.9))); teinte=c*.3; lueur=c*(.62+.3*face+.08*sin(uTemps*2.6)); rugo=.3; }
#endif
  float av=step(0.,p.z);
#if DETAIL == 1
  { teinte=mix(teinte,uC[1],trait(p.x,.0085)*av); float d=trait(p.x,.0032)*av; teinte=mix(teinte,vec3(.72),d*(.6+.4*step(.5,fract(p.y*150.)))); haut+=d*2.; }
#endif
#if DETAIL == 2
  { haut-=2.*trait(p.x-.02,.0012)*av; teinte*=1.-.22*trait(p.x-.02,.0012)*av; vec2 q=vec2(p.x,(fract(p.y/.062)-.5)*.062); float r=length(q)-.0072; float b=dedans(r)*av; teinte=mix(teinte,uC[1],b); teinte*=1.-.35*trait(r,.001)*av; haut+=b*3.; }
#endif
#if DETAIL == 3
  { float d=dedans(abs(p.x)-.043); teinte=mix(teinte,uC[2],dedans(abs(p.x)-.055)); teinte=mix(teinte,uC[1],d); }
#endif
#if DETAIL == 4
  { float d=min(abs(p.z+.012),abs(p.z-.012)); teinte=mix(teinte,uC[1],trait(d,.0062)*step(.1,abs(p.x))*step(p.y,.64)); }
#endif
#if DETAIL == 5
  { float v=abs(p.x)-(p.y-.765)*.36; float dv=dedans(v)*av*step(.05,p.z); teinte=mix(teinte,uC[1],dv); float cr=dedans(abs(p.x)-(.0125+.055*max(0.,.93-p.y)*step(p.y,.95)))*step(p.y,.975)*dv; teinte=mix(teinte,uC[2],cr);
    haut-=2.*trait(v,.0014)*av; teinte*=1.-.4*trait(v,.0014)*av; float r=length(p.xy-vec2(0.,.725))-.0075; teinte*=1.-.5*dedans(r)*av; teinte*=1.-.35*trait(p.x-.012*step(p.y,.7),.0012)*av*step(p.y,.76); vec2 pc=abs(p.xy-vec2(.085,.86))-vec2(.026,.004); teinte=mix(teinte,uC[1],dedans(max(pc.x,pc.y))*av); }
#endif
#if DETAIL == 6
  { float l=p.x*.92+(p.y-.80)*.42; float bord=trait(l,.0145)*av*step(.69,p.y); teinte=mix(teinte,uC[2],bord); float v=abs(p.x)-(p.y-.85)*.42; teinte=mix(teinte,uC[3],dedans(v)*av*(1.-bord)*step(l,-.0)); float bl=dedans(abs(p.y-.685)-.027)*step(abs(p.x),.215); teinte=mix(teinte,uC[1]*(.92+.08*sin(p.y*900.)),bl); haut-=2.*trait(l,.0012)*av; }
#endif
#if DETAIL == 7
  { float y=fract((p.y-.02)/.02)-.5; float ax=abs(p.x)-.112; float zone=step(.075,p.y+p.z*.6)*dedans(abs(ax)-.021)*step(.02,p.z+ (p.y-.09)*.45); teinte=mix(teinte,uC[1],zone*trait(y*.02,.0033)); haut+=zone*trait(y*.02,.0033)*2.; }
#endif
#if DETAIL == 8
  { haut-=2.*trait(p.x-.018,.0012)*av; teinte*=1.-.3*trait(p.x-.018,.0012)*av; vec2 q=vec2(abs(p.x)-.082,p.y-.835); vec2 b=abs(q)-vec2(.036,.036); float r=max(b.x,b.y); teinte*=1.-.38*trait(r,.0016)*av; float ra=max(b.x,abs(q.y-.022)-.0135); teinte*=1.-.38*trait(ra,.0014)*av; teinte*=1.-.1*dedans(ra)*av; }
#endif
#if DETAIL == 9
  { float d=trait(p.x,.0022)*av*step(.8,p.y); teinte=mix(teinte,uC[1],d); teinte*=.95+.07*sin(p.y*520.)*loinP; }
#endif
  #if DETAIL == 10
  { float s=abs(p.x), dehors=step(.105,s); // jean : coutures, poches, braguette, passants
    couture(p.z+.002,step(p.y,.615)); fil(abs(p.z+.002)-.0042,p.y,uC[1],dehors*step(p.y,.6));
    float dp=(length(vec2((s-.158)/.066,(p.y-.632)/.062))-1.)*.06; float po=av*step(p.y,.62)*step(.05,s); couture(dp,po); fil(dp-.0045,p.y+s,uC[1],po); fil(dp-.0085,p.y+s,uC[1],po);
    float br1=mix(p.x-.02,length(vec2(p.x+.004,p.y-.552))-.024,step(p.y,.552)*step(-.004,p.x)); float bo=av*step(p.y,.62)*step(.527,p.y)*step(-.004,p.x); fil(br1,p.y,uC[1],bo); fil(br1+.0045,p.y,uC[1],bo); couture(p.x,av*step(p.y,.62)*step(.46,p.y));
    vec2 q=vec2(s-.072,p.y-.545); vec2 b=abs(q)-vec2(.033,.036); float arr=max(max(b.x,b.y),(-q.y-.05+abs(q.x)*.42)*.92); float ar=1.-av; couture(arr,ar); fil(arr+.0045,p.y+s,uC[1],ar); fil(arr+.0085,p.y+s,uC[1],ar); fil(max(arr+.0085,abs(q.y-.018+.012*cos(q.x*95.))),s,uC[1],ar*step(arr,-.009));
    fil(p.y-.6285,atan(p.x,p.z)*.15,uC[1],1.); fil(p.y-.6505,atan(p.x,p.z)*.15,uC[1],1.);
    float r=length(p.xy-vec2(0.,.6395))-.0075; float bt=dedans(r)*av; teinte=mix(teinte,vec3(.55,.42,.24),bt); haut+=3.*bt; metal=max(metal,bt*.8); rugo=mix(rugo,.35,bt);
    fil(p.y-uCout.x-.012,atan(p.x-sign(p.x)*.107,p.z)*.09,uC[1],1.); }
#endif
#if DETAIL == 11
  { float r=length(vec2(p.x,(fract(p.y/.066)-.5)*.066))-.0068; float b=dedans(r)*av*step(uCout.x+.035,p.y); couture(p.x-.016,av); teinte=mix(teinte,uC[2],b); teinte*=1.-.4*trait(r,.0009)*av; haut+=3.*b; rugo=mix(rugo,.35,b);
    float m=dot(vec2(abs(p.x)-.178,p.y-.925),vec2(.6428,-.766)); float br0=step(.13,abs(p.x))*step(abs(dot(vec2(abs(p.x)-.178,p.y-.925),vec2(.766,.6428))),.1); teinte=mix(teinte,uC[1],dedans(.014-m)*br0);
    float bo=min(abs(p.y-uCout.x-.012),abs(p.y-uCout.x-.024)); teinte=mix(teinte,uC[2],trait(bo,.0028)); float bm=min(abs(m-uCout.y+.012),abs(m-uCout.y+.024)); teinte=mix(teinte,uC[2],trait(bm,.0028)*br0); }
#endif
#if DETAIL == 12
  { float ax=abs(p.x)-.112; float bout=p.z-.108-.9*ax*ax/.05*.2+(p.y-.045)*.25; couture(bout,step(p.y,.09)); teinte=mix(teinte,uC[2],dedans(-bout)); fil(bout+.005,ax,uC[1],step(p.y,.085));
    float tal=-.028-p.z+(p.y-.06)*.28; couture(tal,1.); teinte=mix(teinte,uC[2],dedans(-tal)); fil(tal+.0045,p.y,uC[1],1.); float cote=(p.y-.052-.22*(p.z-.02)); float ou=step(-.026,p.z)*step(p.z,.09); couture(cote,ou); teinte=mix(teinte,uC[3],dedans(abs(p.y-.074-.62*(p.z-.035))-.0065)*ou*step(.03,abs(ax))); 
    vec2 t=fract(vec2(ax,p.z)/.0095)-.5; float tr=dedans(length(t)*.0095-.0016)*step(.115,p.z)*step(p.z,.15)*step(.04,p.y)*step(abs(ax),.03); teinte*=1.-.45*tr; haut-=1.5*tr; }
#endif
#if DETAIL == 13
  { float d=p.x-.05-(p.y-.62)*.12; float z=trait(d,.0036)*av*step(p.y,.93); teinte=mix(teinte,vec3(.62),z*(.55+.45*step(.5,fract(p.y*170.)))); metal=max(metal,z*.7); haut+=2.*z; couture(abs(d)-.009,av*step(p.y,.93));
    vec2 q=mat2(.94,.34,-.34,.94)*vec2(abs(p.x)-.092,p.y-.84); float pz=trait(q.y,.0022)*step(abs(q.x),.028)*av; teinte=mix(teinte,vec3(.62),pz); metal=max(metal,pz*.7); couture(max(abs(q.x)-.031,abs(q.y)-.006),av); couture(p.y-.905+.12*abs(p.x),1.); }
#endif
#if DETAIL == 14
  { vec2 q=vec2(p.x-.074,p.y-.855); vec2 b=abs(q)-vec2(.03,.032); float r=max(max(b.x,b.y),(-q.y-.044+abs(q.x)*.4)*.92); teinte=mix(teinte,uC[1],dedans(r)*av); couture(r,av); fil(r+.004,p.x+p.y,uC[2],av); }
#endif
#if DETAIL == 15
  { fil(abs(p.z+.002)-.0042,p.y,uC[1],step(.105,abs(p.x))*step(p.y,.6)); couture(p.z+.002,step(p.y,.615)); fil(p.y-.6285,atan(p.x,p.z)*.15,uC[1],1.); fil(p.y-.6505,atan(p.x,p.z)*.15,uC[1],1.);
    vec2 a=vec2((p.x-.1)/.036,(p.y-.325)/.02), b=vec2((p.x+.1)/.034,(p.y-.43)/.015), c=vec2((p.x+.104)/.026,(p.y-.29)/.011); float n=.35*fb(p*70.); float r=min(min(length(a),length(b)),length(c))+n; float t=dedans((r-1.)*.02)*av; vec3 fr=vec3(.86,.89,.93)*(.8+.25*step(.45,fract(p.y*210.+br(p*60.)))); teinte=mix(teinte,fr,t); haut+=t*2.*sin(p.y*1300.)-2.*trait((r-1.)*.02,.0014)*av; teinte=mix(teinte,vec3(.8,.85,.9),.5*exp(-max(0.,r-1.)*5.)*av*(1.-t)); }
#endif
#if DETAIL == 16
  { // Maillot : col et patte de boutonnage, poignets, ourlet double, liseré sur les flancs.
    float buste=1.-bras; float col=dedans(length(vec2(p.x,p.z-.015))-.098)*step(.95,p.y); teinte=mix(teinte,uC[2],col);
    float pat=dedans(abs(p.x)-.013)*av*step(.8,p.y)*step(p.y,.99); teinte=mix(teinte,uC[2],pat); couture(abs(p.x)-.0135,av*step(.8,p.y)*step(p.y,.985)); vec2 q=vec2(p.x,(fract(p.y/.05)-.5)*.05); float b=dedans(length(q)-.0052)*av*step(.81,p.y)*step(p.y,.97); teinte=mix(teinte,uC[0],b); haut+=3.*b;
    teinte=mix(teinte,uC[2],bras*dedans(uCout.y-.03-loinE)); couture(loinE-uCout.y+.031,bras);
    float h=p.y-uCout.x; teinte=mix(teinte,uC[2],buste*max(dedans(h-.016),dedans(abs(h-.03)-.004)));
    haut+=.5*step(.5,fract(p.y*170.))*step(.5,fract(p.x*170.+.5*floor(p.y*170.)))*loinP; rugo=.72; }
#endif
#if NUMERO
  { vec2 u=p.z<0.?vec2(-p.x,p.y-.80)/vec2(.24,.24)+.5:vec2(p.x-.104,p.y-.875)/vec2(.066,.066)+.5; if(bras<.5&&abs(p.x)<.16&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec4 t=texture2D(uNumero,u); teinte=mix(teinte,t.rgb,t.a); } }
#endif
#if IMPRIME
  if (p.z>0.) { vec2 u=(p.xy-vec2(-.105,.765))/vec2(.21,.105); if (u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) { vec4 t=texture2D(uImprime,u); teinte=mix(teinte,t.rgb,t.a); } }
#endif
#if COUTURE == 1
  { float m=dot(vec2(abs(p.x)-.178,p.y-.925),vec2(.6428,-.766)); vec3 f=teinte*.72+.03; float t=atan(p.x,p.z)*.15; float buste=step(m,.004);
    fil(p.y-uCout.x-.0165,t,f,buste); fil(p.y-uCout.x-.021,t,f,buste);
    if (uCout.y>.01) { couture(m-.012,step(.12,abs(p.x))*step(.78,p.y)); fil(m-uCout.y+.0145,atan(p.z,(abs(p.x)-.178)*.766+(p.y-.925)*.6428)*.07,f,step(.16,abs(p.x))); couture(p.z+.004,step(.02,m)*step(dot(vec2(abs(p.x)-.178,p.y-.925),vec2(.766,.6428)),0.)); }
    couture(p.z+.004,step(p.y,.83)*step(.08,abs(p.x))*buste); }
#endif
#if COUTURE == 2
  { vec3 f=teinte*.72+.03; couture(p.z+.002,step(p.y,.62)); couture(p.x,step(p.y,.62)*step(.46,p.y)); fil(p.y-uCout.x-.014,atan(p.x-sign(p.x)*.107,p.z)*.09,f,1.); fil(p.y-.6275,atan(p.x,p.z)*.15,f,1.); float s=abs(p.x); float dp=(s-.112)-(p.y-.6)*.42; couture(dp,av*step(p.y,.618)*step(.555,p.y)); }
#endif
}`

const BLANC = new Vector4(0, 1, 0, 99)

/** Matière d'un vêtement, d'une peau ou d'un pelage, peinte d'après la position au repos : aucun pli de texture. Chaque matière ne compile que son motif. */
export function matiere(t: Tissu, o: { coupe?: Vector4; deuxFaces?: boolean; couleurs?: boolean; pieds?: string; coutures?: Coutures; effort?: { value: number } } = {}): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ side: o.deuxFaces ? DoubleSide : FrontSide, vertexColors: !!o.couleurs })
  const c = [0, 1, 2, 3].map((i) => new Color(t.c[i] ?? t.c[t.c.length - 1]!))
  const motif = MOTIFS.indexOf(t.m ?? 'uni'), detail = DETAILS.indexOf(t.d ?? 'rien'), k = o.coutures
  const peau = t.m === 'peau' || t.m === 'poil'
  const cles = `#define MOTIF ${motif}\n#define DETAIL ${detail}\n#define IMPRIME ${t.imprime ? 1 : 0}\n#define NUMERO ${t.numero ? 1 : 0}\n#define COUTURE ${!k ? 0 : k.jambe ? (t.d === 'jean' || t.d === 'dechire' ? 0 : 2) : 1}\n#define PIEDS ${o.pieds ? 1 : 0}\n#define COUPE ${o.coupe ? 1 : 0}\n#define CHAIR ${peau ? 1 : 0}\n`
  const u = {
    uC: { value: c }, uCoupe: { value: o.coupe ?? BLANC }, uRug: { value: t.rug ?? -1 }, uCout: { value: new Vector3(k?.bas ?? 0, k?.manche ?? 0, 0) },
    uNumero: { value: t.numero ? numeroter(t.numero, t.c[t.c.length - 1]!, t.c[0]!) : null }, uImprime: { value: t.imprime ? imprimer(t.imprime, t.c[t.c.length - 1]!) : null }, uPieds: { value: new Color(o.pieds ?? t.c[0]!) }, uEffort: o.effort ?? { value: 0 }, uTemps: HORLOGE,
  }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float creux; varying vec3 vRepos; varying float vCreux; varying float vBras;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRepos = position; vCreux = creux; vBras = 0.;\n#ifdef USE_SKINNING\nvBras = dot(skinWeight, step(vec4(3.5), skinIndex) * step(skinIndex, vec4(9.5)));\n#endif')
    s.fragmentShader = s.fragmentShader
      .replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${cles}${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        #if COUPE
          if (dot(vRepos,uCoupe.xyz) > uCoupe.w) discard;
        #endif
        vec3 fondC = uC[0];
        #ifdef USE_COLOR
          fondC = pow(diffuseColor.rgb, vec3(2.2));
        #endif
        #if PIEDS
          fondC = mix(uPieds, fondC, smoothstep(.075,.1,vRepos.y));
        #endif
        habiller(vRepos, fondC);
        // Fond des plis : plus sombre, et plus chaud sur la peau.
        float ombreC = smoothstep(0.,1.,vCreux);
        #if CHAIR
          teinte *= mix(vec3(.6,.36,.3), vec3(1.), ombreC);
          if (uEffort > 0.) {
            // L'effort : joues et nez rouges, visage plus chaud, peau qui luit par plaques.
            float joue = smoothstep(.115,.02,length(vec3(abs(vRepos.x)-.16,vRepos.y-1.245,(vRepos.z-.13)*.6)));
            float face = smoothstep(1.08,1.16,vRepos.y);
            teinte = mix(teinte, teinte*vec3(1.02,.56,.5), uEffort*(.16+.12*face+.62*joue));
            rugo = mix(rugo, .27, uEffort*.75*smoothstep(.35,.7,br(vRepos*34.)));
          }
        #else
          teinte *= mix(.34, 1., ombreC);
        #endif
        diffuseColor.rgb = teinte;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = uRug < 0. ? rugo : mix(uRug, rugo, metal);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', `{ vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition); float hx=dFdx(haut)*.0011*tendu, hy=dFdy(haut)*.0011*tendu; vec3 r1=cross(dy,normal), r2=cross(normal,dx); float det=dot(dx,r1); vec3 g=sign(det)*(clamp(hx,-abs(det),abs(det))*r1+clamp(hy,-abs(det),abs(det))*r2)*.9; normal=normalize(abs(det)*normal-g); }`)
      // Liseré doux à contre-jour : la peau et le tissu prennent la lumière sur les bords.
      .replace('#include <opaque_fragment>', `{ float b=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.2); outgoingLight += diffuseColor.rgb*b*.42*(1.-metal)*ombreC + lueur; }\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => cles
  m.userData.liberer = () => { (u.uImprime.value as Texture | null)?.dispose(); (u.uNumero.value as Texture | null)?.dispose() }
  return m
}

function numeroter(texte: string, couleur: string, bord: string): CanvasTexture {
  const k = document.createElement('canvas')
  k.width = k.height = 256
  const x = k.getContext('2d')!
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'
  x.font = `900 ${texte.length > 1 ? 190 : 230}px Figtree, -apple-system, system-ui, sans-serif`
  x.strokeStyle = bord; x.lineWidth = 26; x.strokeText(texte, 128, 138, 226)
  x.fillStyle = couleur; x.fillText(texte, 128, 138, 226)
  const r = new CanvasTexture(k)
  r.colorSpace = SRGBColorSpace
  r.anisotropy = 4
  return r
}

function imprimer(texte: string, couleur: string): CanvasTexture {
  const k = document.createElement('canvas')
  k.width = 512; k.height = 256
  const x = k.getContext('2d')!
  x.fillStyle = couleur
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const l = texte.split('\n')
  let t = l.length === 1 ? 190 : 118
  const police = () => { x.font = `900 ${t}px Figtree, -apple-system, system-ui, sans-serif` }
  police()
  while (t > 40 && Math.max(...l.map((v) => x.measureText(v).width)) > 480) { t -= 6; police() }
  l.forEach((v, i) => x.fillText(v, 256, 128 + (i - (l.length - 1) / 2) * t * 0.98))
  const r = new CanvasTexture(k)
  r.colorSpace = SRGBColorSpace
  r.anisotropy = 4
  return r
}
