const O=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,k=`#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform sampler2D uRelief;
uniform vec2 uRes;       // the canvas, in its own pixels
uniform float uSpin;     // how far the globe has turned, in radians
uniform mat3 uBody;      // from the viewer's axes to the globe's (its tilt, before the spin)
uniform vec3 uSun;       // where the light comes from, viewer's axes
uniform vec4 uLook;      // relief strength, share of the lunar term, exposure, light on the night side
uniform vec4 uTone;      // saturation, shoulder, warmth, edge softness in pixels
uniform vec2 uTexel;     // one step of the elevation map
out vec4 o;
const float PI = 3.141592653589793;

void main() {
  float R = 0.5 * min(uRes.x, uRes.y) - 1.0;
  vec2 d = gl_FragCoord.xy - 0.5 * uRes;
  float cover = clamp((R - length(d)) / uTone.w + 0.5, 0.0, 1.0);
  if (cover <= 0.0) { o = vec4(0.0); return; }

  // The point of the sphere under this pixel, seen from far away.
  vec2 p = d / R;
  float pp = dot(p, p);
  if (pp > 0.9992) { p *= sqrt(0.9992 / pp); pp = 0.9992; }
  float z = sqrt(1.0 - pp);
  vec3 n = vec3(p, z);
  vec3 b = uBody * n;

  // How the point moves from one pixel to the next, worked out by hand so the map's seam and the
  // disc's edge cannot upset the choice of detail level.
  vec3 bx = uBody * (vec3(1.0, 0.0, -p.x / z) / R);
  vec3 by = uBody * (vec3(0.0, 1.0, -p.y / z) / R);
  float q = max(b.x * b.x + b.z * b.z, 1e-6);
  float cl = sqrt(q);                                   // cosine of the latitude
  float lon = atan(b.x, b.z);
  float lat = asin(clamp(b.y, -1.0, 1.0));
  vec2 uv = vec2(0.5 + (lon - uSpin) / (2.0 * PI), 0.5 - lat / PI);      // the first row of a map is the north pole
  vec2 dlon = vec2(b.z * bx.x - b.x * bx.z, b.z * by.x - b.x * by.z) / q;
  vec2 dlat = vec2(bx.y, by.y) / max(cl, 0.02);
  vec2 gx = vec2(dlon.x / (2.0 * PI), -dlat.x / PI);
  vec2 gy = vec2(dlon.y / (2.0 * PI), -dlat.y / PI);

  vec3 lin = textureGrad(uMap, uv, gx, gy).rgb;         // linear light: the texture is stored as sRGB

  // Crater walls and mountain fronts: the slope of the ground, from the elevation map.
  vec2 e = uTexel * 1.25;
  float hE = textureGrad(uRelief, uv + vec2(e.x, 0.0), gx, gy).r;
  float hW = textureGrad(uRelief, uv - vec2(e.x, 0.0), gx, gy).r;
  float hN = textureGrad(uRelief, uv - vec2(0.0, e.y), gx, gy).r;
  float hS = textureGrad(uRelief, uv + vec2(0.0, e.y), gx, gy).r;
  float sE = (hE - hW) / (4.0 * PI * e.x) / max(cl, 0.25);
  float sN = (hN - hS) / (2.0 * PI * e.y);
  vec3 east = vec3(b.z, 0.0, -b.x) / max(cl, 1e-3);
  vec3 north = cross(b, east);
  vec3 nv = normalize(b - uLook.x * (east * sE + north * sN)) * uBody;   // back to the viewer's axes

  // Moon dust does not shade like a ball of plaster: it throws light back toward the Sun, so the
  // full disc is nearly as bright at its edge as in the middle. A share of the lunar
  // (Lommel-Seeliger) law and a share of the plain cosine law give that look and keep it round.
  float mu = z;
  float geo = dot(n, uSun);
  float m0 = max(dot(nv, uSun), 0.0);
  float lunar = min(2.0 * m0 / (m0 + mu + 0.03), 1.3);
  float day = mix(m0, lunar, uLook.y) * smoothstep(-0.05, 0.12, geo);

  float l = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  lin = mix(vec3(l), lin, uTone.x);
  lin *= mix(vec3(1.0), vec3(1.035, 1.0, 0.955), uTone.z);
  vec3 col = lin * day * uLook.z + lin * uLook.w * vec3(0.74, 0.86, 1.0);   // the night side keeps a little earthshine
  col = col / (1.0 + uTone.y * col);                    // a soft shoulder so bright rays do not clip
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  o = vec4(col * cover, cover);
}`,F={roll:-.2,pitch:.14,phase:.92,azimuth:.55,relief:.07,lunar:.42,exposure:1.65,fill:.1,saturation:.5,shoulder:.42,warmth:.35,edge:1.25,start:0};function G(h,o={}){const d=h.querySelector("canvas");if(!d)return null;const a={...F,...o.look||{}},A=o.period||480,R=o.still||(()=>!1),P=o.fps?1e3/o.fps:0;let e=null,u=null,l={},x=[],p=!1,m=!1,y=!0,L=!1,s=0,S=0,w=!1,b=null;const E=[],T=(t,r,n,i)=>{t.addEventListener(r,n,i),E.push(()=>t.removeEventListener(r,n,i))};function C(){if(e=d.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"}),!e)return!1;const t=(r,n)=>{const i=e.createShader(r);if(e.shaderSource(i,n),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(i)||"shader");return i};if(u=e.createProgram(),e.attachShader(u,t(e.VERTEX_SHADER,O)),e.attachShader(u,t(e.FRAGMENT_SHADER,k)),e.bindAttribLocation(u,0,"a"),e.linkProgram(u),!e.getProgramParameter(u,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(u)||"link");e.useProgram(u);for(const r of["uMap","uRelief","uRes","uSpin","uBody","uSun","uLook","uTone","uTexel"])l[r]=e.getUniformLocation(u,r);return e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.clearColor(0,0,0,0),!0}function I(t,r,n){const i=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,n?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const f=e.getExtension("EXT_texture_filter_anisotropic");f&&e.texParameterf(e.TEXTURE_2D,f.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,e.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),x[t]={t:i,w:r.naturalWidth||r.width,h:r.naturalHeight||r.height},r.close&&r.close()}async function M(t){try{const r=await fetch(t);if(!r.ok)throw new Error("moon: "+t);return await createImageBitmap(await r.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"})}catch{const n=new Image;return n.decoding="async",await new Promise((i,f)=>{n.onload=i,n.onerror=()=>f(new Error("moon: "+t)),n.src=t}),n}}const U=()=>new Promise(t=>{const r=()=>{clearTimeout(n),t()},n=setTimeout(t,120);requestAnimationFrame(()=>setTimeout(r,0))});let c=0;function z(){const t=Math.min(window.devicePixelRatio||1,o.dprMax||3),r=Math.max(2,Math.round(Math.min(h.offsetWidth||d.clientWidth,h.offsetHeight||d.clientHeight)*t));return r===c?!1:(c=r,d.width=c,d.height=c,!0)}function g(t){if(!p||m||e.isContextLost())return;c||z(),e.viewport(0,0,c,c);const r=Math.cos(a.roll),n=Math.sin(a.roll),i=Math.cos(a.pitch),f=Math.sin(a.pitch);e.uniformMatrix3fv(l.uBody,!1,[r,-n*i,n*f,n,r*i,-r*f,0,f,i]);const X=Math.sin(a.phase);e.uniform3f(l.uSun,-X*Math.cos(a.azimuth),X*Math.sin(a.azimuth),Math.cos(a.phase)),e.uniform2f(l.uRes,c,c),e.uniform1f(l.uSpin,(a.start+t/A*Math.PI*2)%(Math.PI*2)),e.uniform4f(l.uLook,a.relief,a.lunar,a.exposure,a.fill),e.uniform4f(l.uTone,a.saturation,a.shoulder,a.warmth,a.edge),e.uniform2f(l.uTexel,1/x[1].w,1/x[1].h),e.uniform1i(l.uMap,0),e.uniform1i(l.uRelief,1),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3),w||(w=!0,h.classList.add("is-live"),o.onLive&&o.onLive())}const _=()=>o.at!=null?o.at:(b==null&&(b=performance.now()),(performance.now()-b)/1e3);function D(t){s=0,!m&&((!P||t-S>=P-2)&&(S=t,g(_())),v())}function v(){if(!(s||m||!p)){if(R()||o.at!=null){g(o.at!=null?o.at:0);return}!y||L||document.hidden||(s=requestAnimationFrame(D))}}async function B(){try{if(!C())return;const[t,r]=await Promise.all([M(o.map),M(o.relief)]);if(m||e.isContextLost()||(I(0,t,!0),await U(),m||e.isContextLost())||(I(1,r,!1),await U(),m||e.isContextLost()))return;p=!0,v()}catch{p=!1}}if(T(d,"webglcontextlost",t=>{t.preventDefault(),p=!1,w=!1,h.classList.remove("is-live"),s&&cancelAnimationFrame(s),s=0}),T(d,"webglcontextrestored",()=>{x=[],l={},B()}),T(document,"visibilitychange",v),"IntersectionObserver"in window){const t=new IntersectionObserver(r=>{y=r[r.length-1].isIntersecting,v()},{rootMargin:"80px"});t.observe(h),E.push(()=>t.disconnect())}const N=()=>{z()&&p&&g(o.at!=null?o.at:R()?0:_())};if("ResizeObserver"in window){const t=new ResizeObserver(N);t.observe(h),E.push(()=>t.disconnect())}return T(window,"resize",N),B(),{refresh(){v()},hold(t){L=t,t&&s?(cancelAnimationFrame(s),s=0):t||v()},draw:g,pose:()=>({spin:(a.start+(o.at!=null?o.at:R()?0:_())/A*Math.PI*2)%(Math.PI*2),look:a}),destroy(){m=!0,s&&cancelAnimationFrame(s),E.forEach(t=>t()),h.classList.remove("is-live");try{e&&e.getExtension("WEBGL_lose_context")?.loseContext()}catch{}}}}export{G as moon};
