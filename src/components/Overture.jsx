import { useEffect, useRef } from 'react';
import './overture.css';

const ocean = `
precision highp float;
varying vec2 uv;
uniform sampler2D coast, lettering;
uniform vec2 size;
uniform float t, horizon, lower, wide;
uniform vec3 touches[5];
void main(){
  vec2 p = vec2(uv.x,1.-uv.y);
  p.y = mix(lower,1.,p.y);
  float a = size.x / size.y;
  float depth = p.y - horizon;
  vec2 crop = min(vec2(1.),vec2(a/.75,.75/a));
  crop.y=min(crop.y,.51/horizon);
  vec2 photo = (p-vec2(.5,horizon))*crop+vec2(.50,.51);
  if(wide>.5){
    crop=min(vec2(1.),vec2(a/2.,2./a));
    photo=(p-vec2(.5,horizon))*crop+vec2(.50,.616);
  }
  vec3 base=texture2D(coast,photo).rgb;
  if(depth<0.){
    // Let the dark wing at the right cross in front of the letters.
    float mask = smoothstep(.12,.21,base.r);
    // The brighter feather tips are cooler than the sky, even where red values overlap.
    float wing=smoothstep(.62,.65,photo.x)*(1.-smoothstep(.79,.82,photo.x))
      *(1.-smoothstep(.50,.55,photo.y));
    mask=mix(mask,smoothstep(.32,.42,base.r),wing*wide);
    vec4 ink=texture2D(lettering,p);
    gl_FragColor=vec4(mix(base,ink.rgb,ink.a*mask),1.);
    return;
  }
  float d=depth*2.4;
  float wave=sin(p.y*326.+t*1.6+p.x*19.)+sin(p.y*189.-t+p.x*47.);
  float rough=dot(base,vec3(.333))-.55;
  vec2 shift=vec2(.004*wave,.008*wave+.086*rough)*(.15+d);
  for(int i=0;i<5;i++){
    vec3 hit=touches[i];
    float age=t-hit.z;
    vec2 r=(p-hit.xy)*vec2(a,2.3);
    float len=length(r);
    float f=len-age*.29;
    float strength=exp(-abs(f)*21.-age*1.45)*sin(f*166.)*smoothstep(0.,.09,age);
    shift+=r/(len+.001)*strength*vec2(.042,.032);
  }
  // Keep feathers and small surface detail intact underneath the reflected type.
  vec3 water=base;
  vec2 mirrored=vec2(p.x,2.*horizon-p.y)+shift*vec2(1.7,1.15);
  vec4 ink=texture2D(lettering,mirrored);
  float shine=smoothstep(.0,.67,water.r)*(.7+.3*sin(rough*32.+wave));
  water=mix(water,ink.rgb,ink.a*shine*.91*(1.-smoothstep(0.,.33,depth)));
  gl_FragColor=vec4(water,1.);
}`;

function expose(canvas,photo,sky) {
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
  if (!gl) return;
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<photo.naturalHeight) return;
  const program=gl.createProgram();
  function shader(type,source) {
    const part=gl.createShader(type);
    gl.shaderSource(part,source);
    gl.compileShader(part);
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 v; varying vec2 uv; void main(){uv=v*.5+.5;gl_Position=vec4(v,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,ocean);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'v');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const loc=name=>gl.getUniformLocation(program,name);
  const textures=['coast','lettering'].map((name,i)=>{
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.uniform1i(loc(name),i);
    return tex;
  });
  function upload(i,image) {
    gl.activeTexture(gl.TEXTURE0+i);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  }
  upload(0,photo);
  const wide=photo.naturalWidth>photo.naturalHeight;
  gl.uniform1f(loc('wide'),wide?1:0);
  const letters=document.createElement('canvas');
  const ctx=letters.getContext('2d');
  const hits=new Float32Array(15).fill(-10);
  const lower=loc('lower'), clock=loc('t'), drops=loc('touches[0]');
  const frozen = !!canvas.closest('.still');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=0, visible=false, index=0, lastHit=-1;
  let lineY=0;
  function render(now) {
    frame=0;
    if(!visible || document.hidden) return;
    if(!motion.matches && !frozen) frame=requestAnimationFrame(render);
    if(now-last<32 && frame) return;
    last=now;
    gl.uniform1f(clock,now/1000);
    gl.uniform3fv(drops,hits);
    gl.uniform1f(lower,lineY);
    gl.drawArrays(gl.TRIANGLES,0,3);
    canvas.style.opacity=1;
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last=0;
    frame=requestAnimationFrame(render);
  }
  function resize(){
    const box=canvas.parentElement;
    const scale=Math.min(2.5,devicePixelRatio,3840/Math.max(box.clientWidth,box.clientHeight));
    const w=letters.width=Math.round(box.clientWidth*scale);
    const h=letters.height=Math.round(box.clientHeight*scale);
    if(!w||!h) return;
    const tall=w/h<.95;
    const line=h*(wide?.616:tall?.61:.635);
    gl.uniform2f(loc('size'),w,h);
    gl.uniform1f(loc('horizon'),line/h);
    ctx.fillStyle='#fff4db';
    function typeset(word,italic,x,y,px){
      ctx.font=(italic?'italic ':'')+px+'px Georgia, "Times New Roman", serif';
      ctx.letterSpacing=(-px*.067)+'px';
      if(x!=null) ctx.fillText(word,x,y);
      return ctx.measureText(word).width;
    }
    const fs=Math.min(w*(tall?.316:.189),h*.43);
    const sw=typeset('Still',true,null,0,fs),cw=typeset('curious.',false,null,0,fs);
    const left=(w-sw-cw-fs*.21)/2;
    typeset('Still',true,tall?w*.08:left,line-fs*(tall?.79:.08),fs);
    typeset('curious.',false,tall?(w-cw)/2:left+sw+fs*.18,line-fs*.08,fs);
    upload(1,letters);
    // Render the high resolution sky once. Only the water is redrawn each frame.
    lineY=Math.round(line)/h;
    canvas.width=w;
    canvas.height=h;
    gl.viewport(0,0,w,h);
    gl.uniform1f(lower,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    sky.width=w;
    sky.height=Math.round(line);
    sky.getContext('2d').drawImage(canvas,0,0);
    sky.style.height=(lineY*100)+'%';
    sky.style.opacity=1;
    canvas.width=w;
    canvas.height=h-sky.height;
    canvas.style.height=((1-lineY)*100)+'%';
    gl.viewport(0,0,canvas.width,canvas.height);
    refresh();
  }
  function touch(e){
    const r=canvas.getBoundingClientRect(),now=performance.now()/1000;
    if(motion.matches||now-lastHit<.11) return;
    const y=(e.clientY-r.top)/r.height;
    if(y<0) return;
    lastHit=now;
    hits.set([(e.clientX-r.left)/r.width,lineY+y*(1-lineY),now],index*3);
    index=(index+1)%5;
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
  const size=new ResizeObserver(resize);
  size.observe(canvas.parentElement);
  observer.observe(canvas);
  canvas.addEventListener('pointermove',touch);
  canvas.addEventListener('pointerdown',touch);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
    observer.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointermove',touch);
    canvas.removeEventListener('pointerdown',touch);
    motion.removeEventListener('change',refresh);
    document.removeEventListener('visibilitychange',refresh);
    textures.forEach(tex=>gl.deleteTexture(tex));
    gl.deleteBuffer(buf);
    gl.deleteProgram(program);
  };
}

export default function Overture(){
  const surface=useRef(null);
  const source=useRef(null);
  const sky=useRef(null);
  useEffect(()=>{
    const img=source.current;
    let dispose;
    function start(){
      dispose?.();
      dispose=expose(surface.current,img,sky.current);
    }
    img.addEventListener('load',start);
    if(img.complete && img.naturalWidth) start();
    return ()=>{img.removeEventListener('load',start);dispose?.();};
  },[]);
  return <>
    <picture>
      {!new URLSearchParams(location.search).has('original') &&
        <source media="(min-aspect-ratio: 7/5)" srcSet="/prints/dusk.webp"/>}
      <img ref={source} className="shore" alt="Gulls over the sea at sunset" src="/prints/gulls.webp" fetchPriority="high"/>
    </picture>
    <small className="photo-credit">Yuantouzhu, Wuxi</small>
    <h1 id="hero-title"><i>Still</i> curious.</h1>
    <canvas ref={sky} aria-hidden="true"/>
    <canvas className="water" ref={surface} aria-hidden="true"/>
  </>;
}
