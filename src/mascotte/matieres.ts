import { CanvasTexture, Color, DoubleSide, FrontSide, MeshStandardMaterial, SRGBColorSpace, Vector4, type Texture } from 'three'

export const MOTIFS = ['uni', 'denim', 'camouflage', 'rayures', 'marin', 'cotes', 'cuir', 'fleurs', 'pois', 'poil', 'cheveux', 'peau', 'metal', 'spirale', 'raye-fin', 'vague'] as const
export type Motif = (typeof MOTIFS)[number]
export const DETAILS = ['rien', 'zip', 'boutons', 'bande', 'cotes-jambe', 'costume', 'croise', 'lacets', 'treillis', 'lin'] as const
export type Detail = (typeof DETAILS)[number]

export interface Tissu {
  m?: Motif
  /** Une à quatre couleurs : fond, puis motifs, puis détail. */
  c: string[]
  d?: Detail
  /** Texte imprimé sur la poitrine. */
  imprime?: string
  rug?: number
}

const GLSL = /* glsl */ `
varying vec3 vRepos;
uniform int uMotif; uniform int uDetail; uniform vec3 uC[4]; uniform vec4 uCoupe; uniform sampler2D uImprime; uniform float uImprimeOn; uniform vec3 uPieds; uniform float uSouris;
float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float br(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return br(p)*.6+br(p*2.1+7.)*.28+br(p*4.3+3.)*.12; }
float trait(float d, float e){ float w=fwidth(d)+1e-5; return 1.-smoothstep(e-w,e+w,abs(d)); }
float net(float d, float w){ return 1.-smoothstep(-w,w,d); }
float dedans(float d){ float w=fwidth(d)+1e-5; return 1.-smoothstep(-w,w,d); }
vec3 teinte; float haut; float rugo; float metal;
void habiller(vec3 p, vec3 base){
  teinte = base; haut = 0.; rugo = .86; metal = 0.;
  float loinP = smoothstep(.0012,.0004,fwidth(p.x)+fwidth(p.y)+fwidth(p.z));
  float grain = br(p*430.)-.5;
  if (uMotif==0) { teinte *= .955+.09*fb(p*26.); haut = grain*.35*loinP; }
  else if (uMotif==1) { float f = br(vec3(p.x*260.,p.y*24.,p.z*260.)); teinte *= .8+.36*f*mix(.6,1.,loinP)+.1*fb(p*20.);
    float use = smoothstep(.10,.0,abs(abs(p.x)-.095))*smoothstep(0.,.06,p.z)*smoothstep(.2,.4,p.y)*smoothstep(.58,.46,p.y); teinte = mix(teinte, vec3(.62,.72,.84), use*.22); haut = f*.5; }
  else if (uMotif==2) { vec3 q=vec3(p.x*1.,p.y*2.5,p.z*1.)+.018*vec3(br(p*30.),br(p*30.+9.),0.);
    float a=fb(q*9.+2.), b=fb(q*10.+31.), c=fb(q*13.+57.), d=br(q*26.+77.);
    teinte = mix(teinte,uC[1],dedans(.56-a)); teinte = mix(teinte,uC[2],dedans(.585-b)); teinte = mix(teinte,uC[3],dedans(.64-c)); teinte = mix(teinte,vec3(.86,.82,.7),dedans(.93-d)*dedans(a-.5)); teinte *= .96+.08*fb(p*30.); haut=grain*.35*loinP; }
  else if (uMotif==3) { float s=sin(p.x*62.8/.8); teinte = mix(teinte,uC[1],dedans(-s*.012)); haut=grain*.3*loinP; }
  else if (uMotif==4) { float k=fract(p.y/.052); teinte = mix(teinte,uC[1],dedans((abs(k-.5)-.19)*.052)); haut=grain*.3*loinP; }
  else if (uMotif==5) { float a=atan(p.x,p.z)*42.; haut = sin(a)*2.2*smoothstep(.9,.2,fwidth(a)); teinte *= .9+.12*sin(a)*smoothstep(1.2,.3,fwidth(a)); }
  else if (uMotif==6) { rugo=.42; haut = fb(p*120.)*.8; teinte *= .93+.12*fb(p*18.); }
  else if (uMotif==7) { vec3 q=p*vec3(11.,11.,11.); vec2 g=vec2(q.x+q.z*.75, q.y); vec2 i=floor(g); float w=fwidth(q.y)+fwidth(q.x)+fwidth(q.z)*.5; vec3 t=teinte;
    for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 k=i+vec2(a,b); vec2 o=vec2(h3(vec3(k,1.)),h3(vec3(k,2.))); vec2 d=g-k-.25-.5*o; float r=length(d); float an=atan(d.y,d.x)+o.x*6.; float f=r-(.27+.1*o.y)*(.62+.38*abs(cos(an*2.5)));
      t=mix(t, h3(vec3(k,3.))>.45?uC[1]:uC[2], net(f,w)); t=mix(t,uC[3],net(r-.075,w)); } teinte=t; haut=grain*.3*loinP; }
  else if (uMotif==8) { vec2 g=vec2(p.x+p.z*.7,p.y)/.055; float w=fwidth(g.x)+fwidth(g.y); g.x+=.5*mod(floor(g.y),2.); teinte=mix(teinte,uC[1],net(length(fract(g)-.5)-.24,w)); haut=grain*.3*loinP; }
  else if (uMotif==9) { float f=br(vec3(p.x*150.,p.y*44.,p.z*150.)+3.*fb(p*8.)); haut=f*1.5; teinte*=.93+.1*f+.035*fb(p*14.); rugo=.94; }
  else if (uMotif==10) { vec3 q=p-vec3(0.,1.36,0.); float a=atan(q.y+.12,q.x-.1); float f=br(vec3(length(q.xy)*8.,p.z*230.+9.*a,a*3.+p.y*4.)); haut=f*1.6; teinte*=.72+.6*f*f+.16*fb(p*13.); rugo=.56; }
  else if (uMotif==11) { rugo=.62; haut=grain*.12*loinP; }
  else if (uMotif==12) { rugo=.24; metal=1.; }
  else if (uMotif==13) { vec2 q=p.xy-vec2(0.,.8); float a=atan(q.y,q.x)+length(q)*26.+fb(p*20.)*1.4; float k=fract(a/6.2832*3.); teinte=mix(mix(uC[0],uC[1],smoothstep(.0,.3,k)),mix(uC[2],uC[3],smoothstep(.66,.95,k)),smoothstep(.33,.6,k)); haut=grain*.3*loinP; }
  else if (uMotif==14) { float s=abs(fract(p.x/.042+.5)-.5)*.042; teinte=mix(teinte,uC[1],trait(s,.0016)); haut=grain*.3*loinP; }
  else if (uMotif==15) { vec2 g=vec2(p.x+p.z*.8,p.y)/.05; float w=(fwidth(g.x)+fwidth(g.y))*.05; g.x+=.5*mod(floor(g.y),2.); vec2 k=fract(g)-vec2(.5,0.); float r=length(k)*.05; float o=min(min(abs(r-.024),abs(r-.0155)),abs(r-.007)); teinte=mix(teinte,uC[1],net(o-.0012,w)); haut=grain*.25*loinP; }

  float av=step(0.,p.z);
  if (uDetail==1) { teinte=mix(teinte,uC[1],trait(p.x,.0085)*av); float d=trait(p.x,.0032)*av; teinte=mix(teinte,vec3(.72),d*(.6+.4*step(.5,fract(p.y*150.)))); haut+=d*2.; }
  else if (uDetail==2) { haut-=2.*trait(p.x-.02,.0012)*av; teinte*=1.-.22*trait(p.x-.02,.0012)*av; vec2 q=vec2(p.x,(fract(p.y/.062)-.5)*.062); float r=length(q)-.0072; float b=dedans(r)*av; teinte=mix(teinte,uC[1],b); teinte*=1.-.35*trait(r,.001)*av; haut+=b*3.; }
  else if (uDetail==3) { float d=dedans(abs(p.x)-.043); teinte=mix(teinte,uC[2],dedans(abs(p.x)-.055)); teinte=mix(teinte,uC[1],d); }
  else if (uDetail==4) { float d=min(abs(p.z+.012),abs(p.z-.012)); teinte=mix(teinte,uC[1],trait(d,.0062)*step(.1,abs(p.x))*step(p.y,.64)); }
  else if (uDetail==5) { float v=abs(p.x)-(p.y-.765)*.36; float dv=dedans(v)*av*step(.05,p.z); teinte=mix(teinte,uC[1],dv); float cr=dedans(abs(p.x)-(.0125+.055*max(0.,.93-p.y)*step(p.y,.95)))*step(p.y,.975)*dv; teinte=mix(teinte,uC[2],cr);
    haut-=2.*trait(v,.0014)*av; teinte*=1.-.4*trait(v,.0014)*av; float r=length(p.xy-vec2(0.,.725))-.0075; teinte*=1.-.5*dedans(r)*av; teinte*=1.-.35*trait(p.x-.012*step(p.y,.7),.0012)*av*step(p.y,.76); vec2 pc=abs(p.xy-vec2(.085,.86))-vec2(.026,.004); teinte=mix(teinte,uC[1],dedans(max(pc.x,pc.y))*av); }
  else if (uDetail==6) { float l=p.x*.92+(p.y-.80)*.42; float bord=trait(l,.0145)*av*step(.69,p.y); teinte=mix(teinte,uC[2],bord); float v=abs(p.x)-(p.y-.85)*.42; teinte=mix(teinte,uC[3],dedans(v)*av*(1.-bord)*step(l,-.0)); float bl=dedans(abs(p.y-.685)-.027)*step(abs(p.x),.215); teinte=mix(teinte,uC[1]*(.92+.08*sin(p.y*900.)),bl); haut-=2.*trait(l,.0012)*av; }
  else if (uDetail==7) { float y=fract((p.y-.02)/.02)-.5; float ax=abs(p.x)-.112; float zone=step(.075,p.y+p.z*.6)*dedans(abs(ax)-.021)*step(.02,p.z+ (p.y-.09)*.45); teinte=mix(teinte,uC[1],zone*trait(y*.02,.0033)); haut+=zone*trait(y*.02,.0033)*2.; }
  else if (uDetail==8) { haut-=2.*trait(p.x-.018,.0012)*av; teinte*=1.-.3*trait(p.x-.018,.0012)*av; vec2 q=vec2(abs(p.x)-.082,p.y-.835); vec2 b=abs(q)-vec2(.036,.036); float r=max(b.x,b.y); teinte*=1.-.38*trait(r,.0016)*av; float ra=max(b.x,abs(q.y-.022)-.0135); teinte*=1.-.38*trait(ra,.0014)*av; teinte*=1.-.1*dedans(ra)*av; }
  else if (uDetail==9) { float d=trait(p.x,.0022)*av*step(.8,p.y); teinte=mix(teinte,uC[1],d); teinte*=.95+.07*sin(p.y*520.)*loinP; }
  if (uImprimeOn>.5 && p.z>0.) { vec2 u=(p.xy-vec2(-.105,.765))/vec2(.21,.105); if (u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) { vec4 t=texture2D(uImprime,u); teinte=mix(teinte,t.rgb,t.a); } }
}`

const BLANC = new Vector4(0, 1, 0, 99)

/** Matière d'un vêtement, d'une peau ou d'un pelage, peinte d'après la position au repos : aucun pli de texture. */
export function matiere(t: Tissu, o: { coupe?: Vector4; deuxFaces?: boolean; couleurs?: boolean; pieds?: string } = {}): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ side: o.deuxFaces ? DoubleSide : FrontSide, vertexColors: !!o.couleurs })
  const c = [0, 1, 2, 3].map((i) => new Color(t.c[i] ?? t.c[t.c.length - 1]!))
  const u = {
    uMotif: { value: MOTIFS.indexOf(t.m ?? 'uni') }, uDetail: { value: DETAILS.indexOf(t.d ?? 'rien') }, uC: { value: c }, uCoupe: { value: o.coupe ?? BLANC },
    uImprime: { value: t.imprime ? imprimer(t.imprime, t.c[t.c.length - 1]!) : null }, uImprimeOn: { value: t.imprime ? 1 : 0 }, uPieds: { value: new Color(o.pieds ?? t.c[0]!) }, uSouris: { value: o.pieds ? 1 : 0 },
  }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRepos;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRepos = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (dot(vRepos,uCoupe.xyz) > uCoupe.w) discard;
        vec3 fondC = uC[0];
        #ifdef USE_COLOR
          fondC = pow(diffuseColor.rgb, vec3(2.2));
        #endif
        if (uSouris>.5) fondC = mix(uPieds, fondC, smoothstep(.075,.1,vRepos.y));
        habiller(vRepos, fondC); diffuseColor.rgb = teinte;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = ${t.rug === undefined ? 'rugo' : t.rug.toFixed(2)};`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', `{ vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition); float hx=dFdx(haut)*.0011, hy=dFdy(haut)*.0011; vec3 r1=cross(dy,normal), r2=cross(normal,dx); float det=dot(dx,r1); vec3 g=sign(det)*(clamp(hx,-abs(det),abs(det))*r1+clamp(hy,-abs(det),abs(det))*r2)*.9; normal=normalize(abs(det)*normal-g); }`)
      // Liseré doux à contre-jour : la peau et le tissu prennent la lumière sur les bords.
      .replace('#include <opaque_fragment>', `{ float b=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.2); outgoingLight += diffuseColor.rgb*b*.42*(1.-metal); }\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => `mascotte${t.rug ?? ''}`
  m.userData.liberer = () => { (u.uImprime.value as Texture | null)?.dispose(); m.dispose() }
  return m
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
