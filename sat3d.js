const o0=Math.PI,a0=o0*2,M0=(t,r)=>{const i=new Array(9);for(let d=0;d<3;d++)for(let g=0;g<3;g++)i[d*3+g]=t[g]*r[d*3]+t[3+g]*r[d*3+1]+t[6+g]*r[d*3+2];return i},Pe=t=>{const r=Math.cos(t),i=Math.sin(t);return[1,0,0,0,r,i,0,-i,r]},Be=t=>{const r=Math.cos(t),i=Math.sin(t);return[r,0,-i,0,1,0,i,0,r]},Ce=t=>{const r=Math.cos(t),i=Math.sin(t);return[r,i,0,-i,r,0,0,0,1]},F0=(t,r)=>[t[0]*r[0]+t[3]*r[1]+t[6]*r[2],t[1]*r[0]+t[4]*r[1]+t[7]*r[2],t[2]*r[0]+t[5]*r[1]+t[8]*r[2]],x0=t=>{const r=Math.hypot(t[0],t[1],t[2])||1;return[t[0]/r,t[1]/r,t[2]/r]},A0=(t,r)=>[t[1]*r[2]-t[2]*r[1],t[2]*r[0]-t[0]*r[2],t[0]*r[1]-t[1]*r[0]],Ee={x:Pe,y:Be,z:Ce};function tt(t,r=[1,0,0,0,1,0,0,0,1]){let i=r;for(const[d,g]of t)i=M0(Ee[d](g*o0/180),i);return i}function ot(t,r,i=[1,0,0,0,1,0,0,0,1]){const[d,g,e]=x0(t),X=r*o0/180,M=Math.cos(X),$=Math.sin(X),C=1-M;return M0([M+d*d*C,g*d*C+e*$,e*d*C-g*$,d*g*C-e*$,M+g*g*C,e*g*C+d*$,d*e*C+g*$,g*e*C-d*$,M+e*e*C],i)}const at=(t,r)=>M0(t,r),ye=0,ie=1,V0=2,O0=3,c0=4,we=5,z=(t,r,i,d,g,e=ye)=>[t,r,i,d,g,e],I=z(.86,.86,.84,0,.75),J=z(.82,.82,.8,0,.9,c0),f0=z(.52,.52,.52,0,.9,c0),n0=z(.1,.1,.11,0,.85),q0=z(.95,.95,.94,0,.45,c0),l0=z(.6,.61,.64,.45,.45),S0=z(.6,.61,.64,.45,.45,c0),Re=z(.82,.83,.86,.95,.24,c0),H0=z(.22,.23,.25,.6,.5),Te=z(.03,.031,.035,0,.32),S=z(.82,.83,.85,1,.32),O=z(.36,.37,.39,.3,.6,c0),k0=z(.52,.52,.54,.4,.5,O0),e0=z(.014,.014,.017,0,.6),Y0=z(.045,.042,.04,0,.9),j0=z(.005,.007,.011,0,.05),y0=z(.78,.54,.05,0,.55),L0=z(1,.63,.2,1,.2,V0+.45),ge=z(.93,.94,.96,1,.16,V0+.3),w0=z(.93,.94,.96,1,.16,V0+.16),p0=z(.015,.021,.044,0,.2,ie),Me=z(.017,.02,.036,0,.2,ie+.5),$0=z(.78,.78,.76,0,.6,c0+.7),se=z(.8,.82,.85,.5,.36,c0),Fe=z(.6,.31,.07,0,.5,we),_0=z(.085,.085,.095,.2,.55,O0),K0=z(.55,.55,.57,.1,.6,O0),ce=z(.4,.29,.15,.1,.55,O0),fe=z(.74,.6,.34,.9,.35),N0=z(.6,.61,.63,.55,.4),Ae=z(.87,.87,.85,0,.5,c0),J0=z(.79,.79,.77,.1,.55,c0+.3),Q0=z(.72,.73,.75,.55,.38,c0+.5),le=z(.74,.6,.34,.8,.42,c0+.85),Se=z(.66,.67,.69,.3,.5,c0+.3),Ie=z(.2,.195,.185,0,1,6),Ge=z(1,.72,.42,0,.3,7);let V=1;const Xe=t=>V>1&&t>=10?Math.round(t*V):t,b0=14;function P0(){const t=[];let r=[1,0,0,0,1,0,0,0,1],i=[0,0,0],d=I;const g=[],e={};let X=-1;const M=(u,y,p,h,s)=>{const l=F0(r,u),o=F0(r,y);t.push(l[0]+i[0],l[1]+i[1],l[2]+i[2],o[0],o[1],o[2],s[0],s[1],s[2],s[3],s[4],s[5],p,h)},$=(u,y,p,h,s,l,o=1,a=1)=>{M(u,s,0,0,l),M(y,s,o,0,l),M(p,s,o,a,l),M(u,s,0,0,l),M(p,s,o,a,l),M(h,s,0,a,l)},C=(u,y,p,h,s,l,o,a,n,f=0,m=1,c=0,v=1)=>{M(u,s,f,c,n),M(y,l,f,v,n),M(p,o,m,v,n),M(u,s,f,c,n),M(p,o,m,v,n),M(h,a,m,c,n)},_={paint(u){return d=u,_},keep(){return g.push([r,i]),_},back(){return[r,i]=g.pop(),_},move(u,y,p){const h=F0(r,[u,y,p]);return i=[i[0]+h[0],i[1]+h[1],i[2]+h[2]],_},turn(u,y){return r=M0(r,Ee[u](y*o0/180)),_},quiet(){return X=t.length/b0,_},mark(u,y=[0,0,0],p=[0,1,0]){const h=F0(r,y);return e[u]={p:[h[0]+i[0],h[1]+i[1],h[2]+i[2]],n:x0(F0(r,p))},_},quad(u,y,p,h,s,l,o,a,n=d,f=0,m=1,c=0,v=1){return C(u,y,p,h,s,l,o,a,n,f,m,c,v),_},box(u,y,p,h={}){const s=u/2,l=y/2,o=p/2,a=[["x+",[s,-l,o],[s,-l,-o],[s,l,-o],[s,l,o],[1,0,0]],["x-",[-s,-l,-o],[-s,-l,o],[-s,l,o],[-s,l,-o],[-1,0,0]],["y+",[-s,l,o],[s,l,o],[s,l,-o],[-s,l,-o],[0,1,0]],["y-",[-s,-l,-o],[s,-l,-o],[s,-l,o],[-s,-l,o],[0,-1,0]],["z+",[-s,-l,o],[s,-l,o],[s,l,o],[-s,l,o],[0,0,1]],["z-",[s,-l,-o],[-s,-l,-o],[-s,l,-o],[s,l,-o],[0,0,-1]]],n=Math.min(u,y,p),f=V>1&&n>.045?Math.min(.012+.03*n,.2*n,.07):0;if(f){for(const[c,v,b,w,x,R]of a){const E=h[c],P=L=>L.map((U,q)=>R[q]?U:U-Math.sign(U)*f);$(P(v),P(b),P(w),P(x),R,E?E[0]:d,E&&E[1]||1,E&&E[2]||1)}const m=[s,l,o];for(let c=0;c<3;c++){const v=(c+1)%3,b=(c+2)%3;for(const w of[-1,1])for(const x of[-1,1]){const R=(L,U)=>{const q=[0,0,0];return q[c]=U*(m[c]-f),q[v]=w*(L?m[v]-f:m[v]),q[b]=x*(L?m[b]:m[b]-f),q},E=[0,0,0],P=[0,0,0];E[v]=w,P[b]=x,C(R(0,-1),R(1,-1),R(1,1),R(0,1),E,P,P,E,d)}}for(const c of[-1,1])for(const v of[-1,1])for(const b of[-1,1])M([c*s,v*(l-f),b*(o-f)],[c,0,0],0,0,d),M([c*(s-f),v*l,b*(o-f)],[0,v,0],0,0,d),M([c*(s-f),v*(l-f),b*o],[0,0,b],0,0,d);return _}for(const[m,c,v,b,w,x]of a){const R=h[m];$(c,v,b,w,x,R?R[0]:d,R&&R[1]||1,R&&R[2]||1)}return _},tube(u,y,p,h=20,s={}){s.exact||(h=Xe(h));const l=s.from===void 0&&s.to===void 0;if(V>1&&l&&!s.plain&&(s.start||s.end)&&Math.min(y||p,p||y)>.14&&u>.1){const b=Math.min(.012+.03*Math.min(y,p),.06,u*.2),w=(p-y)/u,x=s.start?b:0,R=s.end?b:0,E=y+w*x,P=p-w*R,L=(U,q,Y,u0,r0)=>{for(let Q=0;Q<h;Q++){const j=a0*Q/h,k=a0*(Q+1)/h,T=(F,N,H)=>[F,N*Math.cos(H),N*Math.sin(H)],A=F=>[0,Math.cos(F),Math.sin(F)],B=[r0,0,0];C(T(U,q,j),T(Y,u0,j),T(Y,u0,k),T(U,q,k),A(j),B,B,A(k),s.side||d)}};return _.keep().move(x,0,0).tube(u-x-R,E,P,h,{...s,start:null,end:null,exact:!0}).back(),s.start&&(L(x,E,0,E-b,-1),_.keep().turn("y",180).tube(1e-4,E-b,0,h,{side:s.start,plain:!0,exact:!0}).back()),s.end&&(L(u-R,P,u,P-b,1),_.keep().move(u,0,0).tube(1e-4,P-b,0,h,{side:s.end,plain:!0,exact:!0}).back()),_}const o=s.side||d,a=(y-p)/u,n=1/Math.hypot(1,a),f=(s.from||0)*o0/180,m=(s.to===void 0?360:s.to)*o0/180,c=s.nu||1,v=s.nv||1;for(let b=0;b<h;b++){const w=f+(m-f)*b/h,x=f+(m-f)*(b+1)/h,R=Math.cos(w),E=Math.sin(w),P=Math.cos(x),L=Math.sin(x),U=[a*n,R*n,E*n],q=[a*n,P*n,L*n],Y=[0,y*R,y*E],u0=[u,p*R,p*E],r0=[u,p*P,p*L],Q=[0,y*P,y*L];if(C(Y,u0,r0,Q,U,U,q,q,o,c*b/h,c*(b+1)/h,0,v),s.start){const j=[-1,0,0];M([0,0,0],j,.5,.5,s.start),M(Q,j,0,0,s.start),M(Y,j,1,0,s.start)}if(s.end){const j=[1,0,0];M([u,0,0],j,.5,.5,s.end),M(u0,j,0,0,s.end),M(r0,j,1,0,s.end)}}return _},cap(u,y=0,p=20,h=d){return _.tube(1e-4,u,y,p,{side:h,plain:!0})},rod(u,y,p,h=6,s=d){const l=[y[0]-u[0],y[1]-u[1],y[2]-u[2]],o=Math.hypot(l[0],l[1],l[2]);if(o<1e-6)return _;const a=[l[0]/o,l[1]/o,l[2]/o],n=x0(A0(Math.abs(a[1])<.9?[0,1,0]:[1,0,0],a)),f=A0(a,n);return _.keep().move(u[0],u[1],u[2]),r=M0(r,[a[0],a[1],a[2],n[0],n[1],n[2],f[0],f[1],f[2]]),_.tube(o,p,p,V>1&&p>.02?h*2:h,{side:s,start:s,end:s,plain:!0,exact:!0}),_.back()},bar(u,y,p,h=4,s=d){const l=[y[0]-u[0],y[1]-u[1],y[2]-u[2]],o=Math.hypot(l[0],l[1],l[2]);if(o<1e-6)return _;const a=[l[0]/o,l[1]/o,l[2]/o],n=x0(A0(Math.abs(a[1])<.9?[0,1,0]:[1,0,0],a)),f=A0(a,n);return _.keep().move(u[0],u[1],u[2]),r=M0(r,[a[0],a[1],a[2],n[0],n[1],n[2],f[0],f[1],f[2]]),_.tube(o,p,p,h,{side:s,plain:!0,exact:!0,from:45,to:405}),_.back()},dome(u,y,p=16,h=5,s=d){V>1&&p>=8&&(p=Math.round(p*V),h=Math.round(h*V*.7));const l=(a,n)=>[y*Math.sin(a),u*Math.cos(a)*Math.cos(n),u*Math.cos(a)*Math.sin(n)],o=(a,n)=>x0([Math.sin(a)/y,Math.cos(a)*Math.cos(n)/u,Math.cos(a)*Math.sin(n)/u]);for(let a=0;a<h;a++)for(let n=0;n<p;n++){const f=a/h*o0/2,m=(a+1)/h*o0/2,c=a0*n/p,v=a0*(n+1)/p;C(l(f,c),l(m,c),l(m,v),l(f,v),o(f,c),o(m,c),o(m,v),o(f,v),s)}return _},ball(u,y=12,p=4,h=d){return _.dome(u,u,y,p,h),_.keep().turn("y",180).dome(u,u,y,p,h).back()},hoop(u,y,p=24,h=6,s=d){V>1&&(p=Math.round(p*V),h*=2);const l=(a,n)=>[y*Math.sin(n),(u+y*Math.cos(n))*Math.cos(a),(u+y*Math.cos(n))*Math.sin(a)],o=(a,n)=>[Math.sin(n),Math.cos(n)*Math.cos(a),Math.cos(n)*Math.sin(a)];for(let a=0;a<p;a++)for(let n=0;n<h;n++){const f=a0*a/p,m=a0*(a+1)/p,c=a0*n/h,v=a0*(n+1)/h;C(l(f,c),l(f,v),l(m,v),l(m,c),o(f,c),o(f,v),o(m,v),o(m,c),s)}return _},dish(u,y,p=20,h=5,s=d,l=d){V>1&&(p=Math.round(p*V),h*=2);const o=(n,f,m)=>[y*n*n/(u*u)-m,n*Math.cos(f),n*Math.sin(f)],a=(n,f,m)=>{const c=2*y*n/(u*u),v=Math.hypot(1,c);return[m/v,-m*c*Math.cos(f)/v,-m*c*Math.sin(f)/v]};for(let n=0;n<h;n++)for(let f=0;f<p;f++){const m=u*n/h,c=u*(n+1)/h,v=a0*f/p,b=a0*(f+1)/p;for(const[w,x,R]of[[1,0,s],[-1,u*.035,l]])C(o(m,v,x),o(c,v,x),o(c,b,x),o(m,b,x),a(m,v,w),a(c,v,w),a(c,b,w),a(m,b,w),R)}return _},plate(u,y,p=d){const h=y/2;for(let s=1;s<u.length-1;s++){const l=u[0],o=u[s],a=u[s+1];M([l[0],l[1],h],[0,0,1],0,0,p),M([o[0],o[1],h],[0,0,1],1,0,p),M([a[0],a[1],h],[0,0,1],1,1,p),M([l[0],l[1],-h],[0,0,-1],0,0,p),M([a[0],a[1],-h],[0,0,-1],1,1,p),M([o[0],o[1],-h],[0,0,-1],1,0,p)}for(let s=0;s<u.length;s++){const l=u[s],o=u[(s+1)%u.length],a=o[0]-l[0],n=o[1]-l[1],f=Math.hypot(a,n)||1;$([l[0],l[1],h],[l[0],l[1],-h],[o[0],o[1],-h],[o[0],o[1],h],[n/f,-a/f,0],p)}return _},strip(u,y,p,h,s=4){const l=y/u;for(let o=0;o<u;o++)_.keep().move(-(o+.5)*l,0,0).turn("z",o%2?s:-s).paint(h).box(l,.1,p,{"y+":[h,1,2],"y-":[h,1,2]}).back();return _},done(u,y){const p=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0];for(let a=0;a<t.length;a+=b0)for(let n=0;n<3;n++)p[n]=Math.min(p[n],t[a+n]),h[n]=Math.max(h[n],t[a+n]);const s=y?y.slice(0,3):[(p[0]+h[0])/2,(p[1]+h[1])/2,(p[2]+h[2])/2];let l=y?y[3]:0;if(!y)for(let a=0;a<t.length;a+=b0)l=Math.max(l,Math.hypot(t[a]-s[0],t[a+1]-s[1],t[a+2]-s[2]));const o=new Float32Array(t);for(let a=0;a<o.length;a+=b0)for(let n=0;n<3;n++)o[a+n]=(t[a+n]-s[n])/l;for(const a of Object.values(e))a.p=a.p.map((n,f)=>(n-s[f])/l);return{v:o,count:o.length/b0,cast:X<0?o.length/b0:X,radius:l,marks:e,bias:u||[.018,.0012]}}};return _}function _e(t){const r=P0();r.paint(l0).box(3.2,.22,1.6,{"y-":[H0,1,1],"y+":[S0,4,2]}),r.mark("body",[.35,.12,.3]).mark("antennas",[0,-.15,0],[0,-1,0]).mark("dish",[2.06,-.12,.42],[1,-.2,0]).mark("laser",[1.42,.21,-.55]).mark("thruster",[-1.75,0,.1],[-1,0,0]).mark("tracker",[-1.2,.24,.45]);for(const i of[-.8,.8])for(const d of[-.38,.38])r.keep().move(i,-.125,d).paint(Te).box(1.36,.03,.62).back();for(const i of[-1,1])r.rod([1.55*i,-.03,.42],[1.95*i,-.1,.42],.035,6,S),r.keep().move(1.98*i,-.12,.42).turn("z",-90+22*i).dish(.3,.09,16,3,$0,l0).back(),r.keep().move(1.42*i,.15,-.55).paint(n0).box(.2,.1,.2).back();r.keep().move(-1.2,.17,.45).paint(S).box(.32,.12,.3).back(),r.keep().move(1.15,.18,.38).paint(O).box(.26,.14,.26).back(),r.keep().move(.25,.14,.52).paint(e0).box(.5,.06,.2).back(),r.keep().move(-1.6,0,.1).turn("y",180).tube(.16,.08,.13,10,{side:O,end:e0}).back(),r.keep().move(0,.11,-.66),t&&r.move(0,-.09,-.16).turn("x",-90),r.rod([-.95,0,0],[-.55,.4,0],.03,6,S).rod([.95,0,0],[.55,.4,0],.03,6,S),r.mark("wing",[.2,4.5,.02],[0,0,1]),r.keep().move(0,.03,0).paint(S).box(2.1,.1,.1).back();for(let i=0;i<12;i++)r.keep().move(0,.42+.68*(i+.5),0).turn("x",i%2?2.6:-2.6).paint(S).box(2.9,.665,.026,{"z+":[p0,18,4],"z-":[K0,6,1]}).back();return r.back(),r.done()}function Oe(){const t=P0(),r=g=>1.96-.2909*g,i=-16.2;t.keep().move(-3.72,0,0),t.tube(3.7,1.84,1.84,28,{side:p0,from:-52,to:128,nu:22,nv:16}),t.tube(3.7,1.84,1.84,28,{side:q0,from:128,to:308,nu:6,nv:4}),t.tube(3.7,1.79,1.79,28,{side:e0}),t.keep().turn("y",180).cap(1.84,1.79,28,O).back(),t.keep().move(3.7,0,0).turn("y",180).dome(1.79,.5,28,4,Y0).back();for(const g of[38,128,218,308])t.keep().turn("x",g).move(.05,1.82,0).plate([[0,0],[1.55,0],[.7,.8],[0,.8]],.06,I).back();t.back(),t.keep().move(-.2,0,0).tube(.2,1.98,1.98,36,{side:Y0}).back(),t.tube(2.75,r(0),r(2.75),36,{side:Ae,nu:8,nv:2}),t.keep().move(2.75,0,0).tube(.5,1.16,.8,30,{side:I}).move(.5,0,0).cap(.8,.62,30,O).tube(.34,.62,.62,24,{side:S}).tube(.3,.5,.5,24,{side:e0,start:e0}).move(.34,0,0).cap(.62,.5,24,S).hoop(.56,.05,24,6,S).back(),t.keep().move(3.28,.84,0).turn("z",102),t.rod([-.25,0,-.2],[.1,0,-.2],.04,6,S).rod([-.25,0,.2],[.1,0,.2],.04,6,S),t.move(0,-.84,0).tube(.12,.8,.78,28,{side:I}).move(.12,0,0).dome(.78,.62,28,6,I),t.mark("nose",[.62,0,0],[1,0,0]),t.back(),t.mark("port",[3.62,0,0],[1,0,0]),t.keep().turn("x",64).mark("windows",[1.55,r(1.55)+.03,0],[.28,.96,0]).back(),t.keep().turn("x",22).mark("engines",[.95,r(.95)+.2,0],[.28,.96,0]).back(),t.keep().turn("x",200).mark("shield",[-.1,1.99,0]).back(),t.keep().turn("x",38).mark("cells",[-1.87,1.85,0]).back(),t.keep().turn("x",218).mark("radiator",[-1.87,1.85,0]).back(),t.keep().turn("x",128).mark("fins",[-3.1,2.25,0]).back();const d=(g,e,X,M=6)=>{const $=[];for(const[C,_,u]of[[g/2-X,e/2-X,0],[X-g/2,e/2-X,90],[X-g/2,X-e/2,180],[g/2-X,X-e/2,270]])for(let y=0;y<=M;y++){const p=(u+90*y/M)*o0/180;$.push([C+X*Math.cos(p),_+X*Math.sin(p)])}return $};for(const g of[64,116])t.keep().turn("x",g).move(1.55,r(1.55)+.006,0).turn("z",i).turn("x",-90),t.plate(d(.68,.6,.17),.012,n0).keep().move(0,0,.006).plate(d(.52,.44,.12),.012,j0).back(),t.back();t.keep().turn("x",90).move(.85,r(.85)+.004,0).turn("z",i).turn("x",-90),t.plate(d(.96,.88,.22),.008,n0).keep().move(0,0,.004).plate(d(.9,.82,.19),.01,I).back(),t.back();for(const g of[22,112,202,292]){t.keep().turn("x",g).move(.95,r(.95)+.06,0).turn("z",i),t.paint(I).box(1.5,.26,.66),t.keep().move(.75,0,0).turn("z",-13).move(.3,.005,0).box(.62,.2,.62).back();for(const e of[-.17,.17])t.keep().move(-.72,.03,e).turn("y",180).turn("z",-24).tube(.15,.085,.12,10,{side:e0,end:e0}).back();t.keep().move(.22,.135,0).paint(e0).box(.3,.02,.36).back(),t.back()}return t.keep().turn("x",67).move(-.35,1.93,0).paint(O).box(.9,.2,.36).back(),t.done()}function qe(){const t=P0();let r=11;const i=()=>(r=r*16807%2147483647)/2147483647,d=(o,a,n,f,m=3,c={})=>t.keep().move(o,0,0).tube(a-o,n,c.to||n,c.seg||16,{side:f,start:c.open?null:f,end:c.open?null:f,nu:c.nu||8,nv:m}).back(),g=V>1,e=(o,a,n,f,m)=>{if(!g)return t.keep().move(0,0,(o+a)/2).paint(k0).box(n,f,Math.abs(a-o),{"x+":[k0,m,2],"x-":[k0,m,2],"y+":[k0,2,m],"y-":[k0,2,m]}).back();const c=Math.max(2,Math.round(Math.abs(a-o)/2.25)),v=(a-o)/c,b=n/2-.09,w=f/2-.09,x=[[b,w],[-b,w],[-b,-w],[b,-w]];t.keep().move(0,0,(o+a)/2).paint(O).box(n*.44,f*.38,Math.abs(a-o)*.98,{"x+":[S0,c,2],"x-":[S0,c,2],"y+":[S0,2,c],"y-":[S0,2,c]}).back();for(const[R,E]of[[n*.14,f*.21],[-n*.12,-f*.21]])t.bar([R,E,o],[R,E,a],.07,6,n0);for(const[R,E]of x)t.bar([R,E,o],[R,E,a],.085,4,N0);for(let R=0;R<=c;R++){const E=o+v*R;for(let P=0;P<4;P++){const L=x[P],U=x[(P+1)%4];t.bar([L[0],L[1],E],[U[0],U[1],E],.06,4,N0)}}for(let R=0;R<c;R++){const E=o+v*R,P=E+v;for(let L=0;L<4;L++){const U=x[L],q=x[(L+1)%4],Y=(R+L)%2;t.bar([U[0],U[1],Y?E:P],[q[0],q[1],Y?P:E],.045,4,N0)}}return t},X=(o,a)=>{const n=Math.max(4,Math.round(Math.abs(a-o)/1.15)),f=(a-o)/n,m=[0,1,2].map(c=>[.5*Math.cos(c*a0/3+.52),.5*Math.sin(c*a0/3+.52)]);for(const c of m)t.bar([c[0],o,c[1]],[c[0],a,c[1]],.034,4,N0);for(let c=0;c<=n;c++){const v=o+f*c;for(let b=0;b<3;b++){const w=m[b],x=m[(b+1)%3];t.bar([w[0],v,w[1]],[x[0],v,x[1]],.022,3,N0)}}for(let c=0;c<n;c++){const v=o+f*c,b=v+f;for(let w=0;w<3;w++){const x=m[w],R=m[(w+1)%3];t.bar([x[0],v,x[1]],[R[0],b,R[1]],.009,3,n0)}}},M=(o,a,n,f=[45,135,225,315])=>{if(g)for(const m of f){const c=m*o0/180,v=Math.cos(c),b=Math.sin(c),w=n+.11,x=n+.004;for(let R=o+.55;R+1<=a-.3;R+=1.65){t.bar([R,w*v,w*b],[R+1,w*v,w*b],.019,4,y0);for(const E of[R+.07,R+.93])t.bar([E,x*v,x*b],[E,w*v,w*b],.014,4,y0)}}};let $=29;const C=()=>($=$*16807%2147483647)/2147483647,_=(o,a,n,f)=>{if(g)for(const m of f){t.keep().turn("x",m+10),t.bar([o+.35,n+.07,0],[a-.35,n+.07,0],.022,6,l0);for(let c=o+.6;c<a-.4;c+=.85)t.keep().move(c,n+.025,0).paint(O).box(.05,.07,.1).back();t.back();for(let c=o+.6+C()*.6;c<a-.6;c+=.95+C()*1.2){const v=C();if(t.keep().turn("x",m-9+C()*8).move(c,n-.005,0),v<.3)t.keep().move(0,.015,0).paint(O).box(.16,.03,.16).back(),t.rod([0,.02,0],[0,.12,0],.04,8,l0);else if(v<.62){const b=.3+C()*.35,w=.14+C()*.14,x=.22+C()*.2;t.keep().move(0,.015,0).paint(O).box(b+.08,.03,x+.08).back(),t.keep().move(0,.03+w/2,0).paint(C()<.45?L0:J).box(b,w,x).back()}else v<.82?(t.rod([0,0,0],[0,.13,0],.065,10,I).rod([0,.13,0],[0,.16,0],.035,8,l0),t.bar([0,.15,0],[.12,.15,.04],.01,4,n0)):(t.keep().move(0,.015,0).paint(O).box(.34,.03,.34).back(),t.rod([0,.03,0],[0,.25,0],.03,8,I).rod([0,.25,0],[0,.29,0],.05,8,I),t.keep().move(.24,.05,0).paint(n0).box(.02,.1,.1).back());t.back()}}},u=(o,a,n)=>{if(!g)return;const f=Math.min(1,a*.48);t.keep().move(o,0,0),t.tube(.4,a*.97,f+.3,32,{side:n,nu:16,nv:1}),t.keep().move(.4,0,0).cap(f+.3,f-.01,32,O).back(),t.keep().move(.4,0,0).tube(.2,f,f,32,{side:l0,end:l0}).back(),t.keep().move(.605,0,0).cap(f*.8,f*.74,32,n0).back(),t.keep().move(.61,0,0).cap(f*.74,0,32,I).back();for(let m=0;m<16;m++){const c=a0*(m+.5)/16;t.keep().move(.62,f*.89*Math.cos(c),f*.89*Math.sin(c)).paint(O).box(.04,.07,.07).back()}for(let m=0;m<4;m++){const c=a0*m/4+o0/4;t.keep().turn("x",c*180/o0).move(.5,f+.06,0).paint(l0).box(.2,.12,.14).back()}t.back()},y=z(1,.66,.24,1,.14),p=(o,a,n,f)=>{const c=o/2,v=a/2,b=n/2;for(const w of[-1,1])for(const x of[-1,1])t.keep().move(0,w*v,x*b).paint(f).box(o+.045,.045,.045).back(),t.keep().move(w*c,0,x*b).paint(f).box(.045,a+.045,.045).back(),t.keep().move(w*c,x*v,0).paint(f).box(.045,.045,n+.045).back()},h=()=>{t.tube(.26,1.5,1.5,28,{side:J,end:J,nu:7,nv:1}),t.keep().move(.26,0,0);const o=.62,a=1.4,n=.94,f=(c,v,b)=>[c,v*Math.cos(b),v*Math.sin(b)],m=(c,v,b)=>c.map((w,x)=>w+(v[x]-w)*b);for(let c=0;c<6;c++){const v=c*60*o0/180,b=(c+1)*60*o0/180,w=f(0,a,v),x=f(o,n,v),R=f(o,n,b),E=f(0,a,b),P=x0(A0([x[0]-w[0],x[1]-w[1],x[2]-w[2]],[E[0]-w[0],E[1]-w[1],E[2]-w[2]])),L=P[1]*Math.cos((v+b)/2)+P[2]*Math.sin((v+b)/2)<0?P.map(k=>-k):P,U=[(w[0]+x[0]+R[0]+E[0])/4,(w[1]+x[1]+R[1]+E[1])/4,(w[2]+x[2]+R[2]+E[2])/4],q=k=>m(k,U,.24),Y=k=>k.map((T,A)=>T-L[A]*.035),u0=q(w),r0=q(x),Q=q(R),j=q(E);for(const[k,T,A,B]of[[w,x,u0,r0],[x,R,r0,Q],[R,E,Q,j],[E,w,j,u0]])t.quad(k,T,B,A,L,L,L,L,I),t.quad(A,B,Y(B),Y(A),L,L,L,L,l0);t.quad(Y(u0),Y(r0),Y(Q),Y(j),L,L,L,L,j0),t.keep().move(-.02,0,0).turn("x",(v+b)/2*180/o0).move(0,1.52+.31,0).turn("z",-6).paint(I).box(.05,.62,.84).back()}t.keep().move(o,0,0).cap(n+.005,.46,30,I).back(),t.keep().move(o-.035,0,0).tube(.035,.46,.46,30,{side:l0}).cap(.46,0,30,j0).back(),t.back()},s=()=>{t.keep().move(1.15,0,0).paint(f0).ball(1.12,12,4).back(),t.keep().move(2.2,0,0).tube(2,1.05,1.1,14,{side:f0}).move(2,0,0).tube(2.5,1.1,1.3,14,{side:K0,end:e0}).back();for(const o of[-1,1])t.keep().move(5.3,0,o*3.4).paint(S).box(1.35,.05,4.2,{"y+":[p0,4,10],"y-":[_0,1,4]}).back()},l=(o,a,n,f)=>{t.keep().move(0,a*1.75,o),t.keep().move(0,a*.45,0).paint(O).box(1.5,.9,1.5).back(),t.turn("y",n),g?X(a*.9,a*35.6):t.rod([0,a*.9,0],[0,a*35.6,0],.2,6,k0);for(const m of[-1,1])if(t.keep().move(0,a*2.3,m*3.5).paint(K0).box(.55,.55,4.7).back(),t.keep().move(0,a*19.1,m*3.5).paint(H0).box(.05,33,4.6,{"x+":[Me,g?56:8,g?410:41],"x-":[Fe,1,g?82:41]}).back(),g)for(const c of[-2.32,2.32])t.bar([0,a*2.6,m*3.5+c],[0,a*35.6,m*3.5+c],.012,3,S);if(t.keep().move(0,a*35.75,0).paint(S).box(.3,.3,11.7).back(),o===35&&a===1&&t.mark("wings",[.04,24,3.5],[1,0,0]),f){t.keep().move(1.3,a*12.5,0).turn("z",a*7),o===35&&a===1&&t.mark("rollout",[.04,0,0],[1,0,0]),t.paint(H0).box(.05,18.5,6.1,{"x+":[p0,12,30],"x-":[_0,2,12]});for(const m of[-1,1])t.rod([0,-9.4,m*3.15],[0,9.4,m*3.15],.12,6,H0);t.back()}t.back()};e(-6.7,6.7,4.6,4.2,5);for(const o of[-1,1])e(6.7*o,20.4*o,4.3,3.9,6),e(20.4*o,26.5*o,4,3.5,3);for(let o=0;o<46;o++){const a=-25+50*i(),n=.7+1.5*i(),f=.5+1*i(),m=.8+1.8*i(),c=Math.floor(i()*4),v=[I,O,S0,I,n0,J][Math.floor(i()*6)],b=c===0?[.3-i(),2.1+f/2,a]:c===1?[.3-i(),-2-f/2,a]:c===2?[2.2+n/2,.5-i(),a]:[-2.2-n/2,.5-i(),a];t.keep().move(b[0],b[1],b[2]).paint(v).box(n,f,m).back()}for(const[o,a]of[[.6,-22.5],[-.6,-15.5],[.7,15.5],[-.5,22.5]])t.keep().move(o,2.9,a).paint(O).box(3.6,.5,4.4).move(0,.7,0).paint(I).box(2.6,.9,3.2).back();for(const o of[-1,1])t.rod([-1.2,2.5,9*o],[-1.2,2.5,18*o],.55,10,I);t.rod([2.6,.4,-3],[8.5,5.4,-6.5],.19,6,I).rod([8.5,5.4,-6.5],[13.6,-.2,-9.5],.19,6,I);for(const o of[[2.6,.4,-3],[8.5,5.4,-6.5],[13.6,-.2,-9.5]])t.keep().move(o[0],o[1],o[2]).paint(S).ball(.36,8,3).back();t.mark("arm",[8.5,5.8,-6.5]).mark("truss",[2.2,.4,11],[1,0,0]);for(const o of[-1,1]){t.keep().move(-2.2,.2,13.5*o).turn("z",o>0?-24:-13),t.paint(O).box(1.3,1.3,11.6);for(const a of[-3.75,0,3.75])t.keep().move(-.6,0,a).strip(8,23,3.35,q0,3.5).back();o>0&&t.mark("radiators",[-12,.12,0]),t.back(),o>0&&t.mark("joint",[0,2.1,27.4]),t.keep().move(0,0,27.4*o).turn("y",-90).move(-.8,0,0).tube(1.6,2.05,2.05,24,{side:S,start:S,end:S}).back(),t.keep().turn("z",o>0?100:81),e(28.3*o,39*o,3.6,3.3,5);for(const[a,n]of[[-1.5,-1.4],[1.5,-1.4],[-1.5,1.4],[1.5,1.4]])t.rod([a,n,39*o],[a,n,42.5*o],.11,5,k0);t.rod([-1.5,-1.4,39*o],[1.5,1.4,42.5*o],.08,5,k0).rod([1.5,-1.4,39*o],[-1.5,1.4,42.5*o],.08,5,k0),e(42.5*o,52.6*o,3.3,3.1,5),l(35*o,1,o>0?8:-6,!0),l(35*o,-1,o>0?172:9,o<0),l(49.5*o,1,o>0?-10:186,o<0),l(49.5*o,-1,o>0?6:168,!1);for(const a of[32.6,47.2])t.keep().move(-1.9,0,a*o).strip(7,13,3.3,q0,5).back();t.back()}t.keep().move(0,-4.5,0),d(-.5,8,2.15,J0,5,{nu:10}),M(-.5,8,2.15),_(-.5,8,2.15,[90,180,270]),t.mark("lab",[4.2,-.4,2.15],[0,0,1]).mark("capsule",[19.4,1.62,0]).mark("zarya",[-15,2.06,0]).mark("zvezda",[-31.6,2.06,0]).mark("dish",[-3.2,9.7,2.2]),d(8,15.2,2.2,J,3),d(-6,-.5,2.25,J,2),t.keep().move(15.2,0,0).tube(1.9,1.15,.8,14,{side:n0,end:n0}).move(1.9,0,0).tube(.4,.62,.62,14,{side:S}).move(.4,0,0).tube(.5,.8,1.16,20,{side:I}).move(.5,0,0).tube(2.75,1.16,1.96,24,{side:J,nu:10,nv:3}).move(2.75,0,0).tube(.2,1.98,1.98,24,{side:Y0}).move(.2,0,0).tube(3.7,1.84,1.84,20,{side:p0,from:20,to:200,nu:16,nv:12}).tube(3.7,1.84,1.84,20,{side:q0,from:200,to:380,nu:5,nv:3}).tube(3.7,1.79,1.79,20,{side:e0}).back(),t.keep().move(11.6,0,0).turn("y",90),d(2.2,13.4,2.2,J0,6,{nu:10}),M(2.2,13.4,2.2,[45,135,225]),_(2.2,13.4,2.2,[90,180]),_(8,13.4,2.2,[0]),u(13.4,2.2,J0),t.mark("kibo",[8.6,2.2,0]).mark("porch",[16.3,-.35,0]),t.keep().move(5.4,2.2,0).turn("z",90).tube(4.2,2.2,2.2,16,{side:J,end:J,nu:8,nv:2}),u(4.2,2.2,J),t.back(),t.keep().move(16.3,-.9,0).paint(O).box(5.4,1,5).back();for(const[o,a,n]of[[14.6,-1.4,1.5],[15.9,1.3,1.9],[17.6,-1.2,1.3],[18.2,1.4,1.7],[16.6,0,1.2]]){const f=i()>.5?I:L0;t.keep().move(o,-.4+n/2,a).paint(f).box(1.2,n,1.5),g&&(f===L0&&p(1.2,n,1.5,y),t.keep().move(0,-n/2+.03,0).paint(O).box(1.3,.06,1.6).back(),t.keep().move(0,n/2+.015,0).paint(O).box(.36,.03,.36).back(),t.rod([0,n/2+.03,0],[0,n/2+.26,0],.03,8,I).rod([0,n/2+.26,0],[0,n/2+.3,0],.05,8,I)),t.back()}t.rod([13.4,1.6,.9],[17.5,3.2,.6],.14,6,I).rod([17.5,3.2,.6],[20.5,1.2,-.3],.14,6,I),t.back(),t.keep().move(11.6,0,0).turn("y",-90),d(2.2,9.1,2.25,Se,4,{nu:10}),M(2.2,9.1,2.25,[45,135,225,315]),_(2.2,9.1,2.25,[0,90,180,270]),t.mark("columbus",[5.6,2.26,0]),t.keep().move(9.9,.3,0).paint(O).box(1.5,2.2,2.6).back(),t.back(),t.keep().move(-3.2,0,0).turn("y",90),d(2.25,9,2.25,J,3),u(9,2.25,J),t.mark("cupola",[7.2,-3.2,0],[0,-1,0]).mark("soft",[6.4,1.62,-4.3]),t.keep().move(7.2,-2.25,0).turn("z",-90),h(),t.back(),t.keep().move(6.4,0,2.25).turn("y",-90).tube(6.4,2.25,2.25,16,{side:J,end:J,nu:8,nv:3}).back(),t.keep().move(6.4,0,-2.25).turn("y",90).tube(.7,1.1,1.6,14,{side:w0}).move(.7,0,0).tube(2.6,1.6,1.6,14,{side:w0}).move(2.6,0,0).dome(1.6,.7,14,3,w0).back(),t.back(),t.keep().move(-3.2,0,0).turn("y",-90),d(2.25,5,2,J,2),d(5,7.7,1,J,2),u(7.7,1,J),t.mark("airlock",[4.1,2.02,0]);for(const[o,a]of[[1.75,1.35],[1.75,-1.35],[-1.75,1.35],[-1.75,-1.35]])t.keep().move(3.7,o,a).paint(I).ball(.62,10,3).back();t.back(),t.keep().move(-3.2,3.9,0).paint(O).box(3.2,3.4,3.2).back(),t.rod([-3.2,5.6,1],[-3.2,9.2,2.2],.12,6,S),t.keep().move(-3.2,9.4,2.2).turn("z",62).dish(.95,.24,18,4,$0,l0).back(),t.keep().move(-3.2,-2.25,0).turn("z",-90),d(0,.5,.8,S,1),d(.5,5.6,1.53,Re,3),t.mark("cargo",[3,0,1.55],[0,0,1]),d(5.6,6.9,1.15,L0,1);for(const o of[-1,1])t.rod([6.3,0,o*1.1],[6.3,0,o*1.75],.06,6,S),t.keep().move(6.3,0,o*3.6).turn("z",90).turn("y",o*12).tube(.04,1.85,1.85,20,{side:S,start:ce,end:p0}).back();t.back(),t.keep().move(-6,0,0).turn("y",180).tube(2.4,1.15,.8,14,{side:n0,end:n0}).back(),d(-10.4,-8.4,1.5,f0,1),d(-19.6,-10.4,2.05,f0,5);for(const o of[-1,1])t.keep().move(-15,.3,o*3.4).paint(S).box(3,.07,2.6,{"y+":[p0,6,5],"y-":[_0,2,2]}).back();t.keep().move(-21.2,0,0).paint(f0).ball(1.55,14,5).back(),d(-26.6,-22.6,1.45,f0,2),t.keep().move(-26.6,0,0).turn("y",180).tube(1.2,1.45,2.05,16,{side:f0}).back(),d(-33.4,-27.8,2.05,f0,3),d(-35.4,-33.4,1,O,1);for(const o of[-1,1])t.rod([-30.4,0,o*2.05],[-30.4,0,o*3.6],.1,6,S),t.keep().move(-30.4,0,o*9.4).turn("z",16).paint(S).box(3.3,.07,11.6,{"y+":[p0,6,22],"y-":[_0,2,8]}).back();t.keep().move(-35.4,0,0).turn("y",180).mark("ferry",[3.2,1.12,0]),s(),t.back(),t.keep().move(-12,-2.05,0).turn("z",-90),d(0,6,1.17,f0,3),t.move(6,0,0),s(),t.back(),t.keep().move(-21.2,1.55,0).turn("z",90),d(0,4,1.27,f0,2),t.move(4,0,0),s(),t.back(),t.keep().move(-21.2,-1.55,0).turn("z",-90),d(0,3.2,1.3,f0,1),d(3.2,12,2.05,f0,4),t.mark("nauka",[7.6,0,2.07],[0,0,1]);for(const o of[-1,1])t.keep().move(7,0,o*6.4).turn("z",20).paint(S).box(2.8,.06,7.2,{"y+":[p0,5,14],"y-":[_0,2,6]}).back();return t.keep().move(13.5,0,0).paint(f0).ball(1.65,12,4).back(),t.rod([4,2.1,.5],[9,4.2,1.5],.13,6,I).rod([9,4.2,1.5],[13,2.3,.4],.13,6,I),t.back(),t.back(),t.done()}function He(){const t=P0();t.paint(L0).box(2.4,3,2.2,{"z+":[se,6,8],"z-":[se,6,8]}),t.keep().move(0,-1.53,0).paint(I).box(2.3,.06,2.1).back();for(const r of[-1,1]){for(const i of[-.5,0,.5])t.keep().move(r*.82,-1.56,i).turn("z",-90-r*16).tube(.46,.09,.19,12,{side:S,end:e0}).back();if(t.rod([r*1.2,.5,.25],[r*2.5,-.15,.1],.045,6,S).rod([r*1.2,.5,-.25],[r*2.5,-.15,-.1],.045,6,S),t.keep().move(r*2.7,-.3,0).turn("z",-90-r*14).dish(1.25,.31,28,6,le,le),V>1){for(let i=0;i<16;i++){const d=i*a0/16,g=e=>[.31*e*e/(1.25*1.25)-.06,e*Math.cos(d),e*Math.sin(d)];for(let e=0;e<5;e++)t.bar(g(.12+e*.226),g(.12+(e+1)*.226),.016,4,n0)}t.keep().move(-.16,0,0).tube(.16,.16,.12,16,{side:O,start:O}).back()}r>0&&t.mark("dishes",[.12,.3,0],[1,0,0]),t.back();for(const i of[-1,1])t.keep().move(r*1.1,1.35,i*1).paint(O).box(.22,.22,.22).back()}t.keep().move(.15,-1.6,.55).turn("z",-90).dish(.44,.13,16,3,$0,S).back(),t.rod([-.6,-1.56,-.6],[-.6,-2.3,-.6],.03,5,S),t.mark("horns",[-.82,-1.9,0],[0,-1,0]).mark("ground",[.15,-1.78,.55],[0,-1,0]).mark("body",[1.21,.4,.2],[1,0,0]).mark("mirrors",[.3,.6,1.11],[0,0,1]).mark("engine",[0,2.2,0]);for(const r of[-1,1]){t.keep().move(0,.15,r*1.1).turn("z",-25),t.rod([0,0,0],[-.9,0,r*1.5],.04,6,S).rod([0,0,0],[.9,0,r*1.5],.04,6,S);for(let i=0;i<4;i++)t.keep().move(0,0,r*(2.7+i*2.42)).paint(S).box(2.5,.05,2.34,{"y-":[p0,12,11],"y+":[_0,3,3]}).back();r>0&&t.mark("wings",[0,-.04,6.3],[0,-1,0]),t.back()}return t.keep().move(0,1.5,0).turn("z",90).tube(.65,.2,.44,16,{side:O,end:e0}).back(),t.keep().move(.7,1.52,-.6).turn("z",90).tube(.5,.05,.14,10,{side:S,end:e0}).back(),t.done()}function $e(){const t=P0();t.keep().move(-6.6,0,0),t.keep().turn("y",180).dome(2.14,.45,32,4,w0).back(),t.tube(3.5,2.14,2.14,36,{side:w0}),t.move(3.5,0,0).tube(1.55,2.17,2.17,36,{side:Q0,nu:10,nv:1}),t.move(1.55,0,0).tube(.38,2.14,1.54,36,{side:w0}),t.move(.38,0,0).tube(7.77,1.53,1.53,36,{side:ge}),t.tube(7.6,1.46,1.46,36,{side:e0,start:e0}),t.move(7.77,0,0).cap(1.53,1.46,36,S),t.back();for(const[r,i]of[[-3.1,2.17],[-1.55,2.17],[2.75,1.55],[6.5,1.55]])t.keep().move(r,0,0).hoop(i,.045,36,6,S).back();for(const r of[40,130,220,310]){if(t.keep().turn("x",r).move(-4.85,2.15,0).paint(Q0).box(2.5,.05,1.5,{"y+":[Q0,2,1]}),V>1)for(const i of[-.45,.45]){t.bar([-.5,.11,i],[.5,.11,i],.018,4,y0);for(const d of[-.46,.46])t.bar([d,.02,i],[d,.11,i],.013,4,y0)}t.back()}for(const r of[10,70,130,190,250,310]){t.keep().turn("x",r);const i=V>1?.07:0;if(t.rod([-.8,1.62+i,0],[2.4,1.62+i,0],.03,5,y0).rod([3.1,1.62+i,0],[6.2,1.62+i,0],.03,5,y0).rod([-6.2,2.23+i,0],[-3.5,2.23+i,0],.03,5,y0),V>1)for(const[d,g,e,X]of[[-.8,2.4,1.53,1.69],[3.1,6.2,1.53,1.69],[-6.2,-3.5,2.14,2.3]])for(let M=d+.1;M<=g-.05;M+=(g-d-.2)/3)t.bar([M,e,0],[M,X,0],.016,4,y0);t.back()}t.keep().move(6.62,1.56,0).turn("z",108),t.rod([-.3,0,-.5],[.1,0,-.5],.05,6,S).rod([-.3,0,.5],[.1,0,.5],.05,6,S),t.move(0,-1.53,0).tube(.08,1.53,1.53,36,{side:w0,start:w0,end:l0}),t.mark("door",[-.02,0,0],[-1,0,0]),t.back(),t.mark("mirror",[6.55,0,0],[1,0,0]),t.keep().turn("x",300).mark("tube",[3.4,1.56,0]).back(),t.keep().turn("x",40).mark("instruments",[-4.85,2.2,0]).back(),t.keep().turn("x",340).mark("equipment",[-2.3,2.2,0]).back(),t.keep().turn("x",70).mark("rails",[.8,1.67,0]).back();for(const r of[-1,1]){t.rod([-.3,0,r*1.5],[-.3,0,r*2.9],.09,8,S),t.keep().move(-.3,0,r*4.15).turn("z",18),t.paint(fe).box(7.2,.08,.12);for(const i of[-1,1])t.keep().move(0,0,i*.66).paint(fe).box(7.1,.05,1.2,{"y+":[p0,30,5],"y-":[ce,10,2]}).back();r>0&&t.mark("wings",[1.6,.05,.66]),t.back(),t.rod([-2.3,0,r*2.14],[-2.3,0,r*2.5],.09,8,S)}for(const r of[-1,1])t.rod([1.4,r*1.5,0],[1.4,r*3.4,0],.045,6,S),t.keep().move(1.4,r*3.5,0).turn("z",r*90).dish(.65,.17,20,4,$0,l0).back(),r>0&&t.mark("antenna",[1.4,3.75,0]);return t.done()}const Ue={flat:()=>_e(!1),open:()=>_e(!0),capsule:Oe,station:qe,bird:He,scope:$e},nt={workshop:P0,stuff:z,PLAIN:ye,CELL:ie,FOIL:V0,RIB:O0,SEAM:c0,BACK:we,EYE:7,WHITE:I,CLOTH:J,GREYCLOTH:f0,DIM:n0,RADIATOR:q0,ALLOY:l0,PANEL:S0,SHINY:Re,UNDER:H0,TILE:Te,BRIGHT:S,GREY:O,TRUSS:k0,DARK:e0,CHAR:Y0,GLASS:j0,YELLOW:y0,GOLD:L0,SILVER:ge,SILVERS:w0,CELLS:p0,SHEET:Me,DISH:$0,MIRRORS:se,AMBER:Fe,REAR:_0,PALE:K0,TAN:ce,FRAME:fe,DUST:Ie,LAMP:Ge,STRUT:N0,HULL:Ae,SHIELD:J0,DOORS:Q0,MESH:le,GREYSHIELD:Se},Ve=7,ue=`#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNrm;
layout(location = 2) in vec3 aCol;
layout(location = 3) in vec3 aMat;
layout(location = 4) in vec2 aUv;
uniform mat3 uRot;
uniform vec3 uCam;          // where the camera stands, in the turned craft's axes; it looks along -z
uniform vec4 uLens;         // how strongly it enlarges (x, y), and how far the picture is shifted (z, w)
uniform vec2 uSpan;         // nearest and farthest distance it sees
out vec3 vN; out vec3 vP; out vec3 vO; out vec3 vCol; out vec3 vMat; out vec2 vUv;
void main() {
  vec3 p = uRot * aPos;
  vP = p; vO = aPos; vN = uRot * aNrm; vCol = aCol; vMat = aMat; vUv = aUv;
  // Through a lens: what is nearer is larger.
  float w = uCam.z - p.z;
  gl_Position = vec4((p.xy - uCam.xy) * uLens.xy + uLens.zw * w, (w * (uSpan.y + uSpan.x) - 2.0 * uSpan.y * uSpan.x) / (uSpan.y - uSpan.x), w);
}`,Ye=`#version 300 es
layout(location = 0) in vec3 aPos;
uniform mat3 uRot;
uniform mat3 uLight;
uniform vec3 uCrop;         // the middle of the picture (x, y) and its enlargement
void main() {
  vec3 q = uLight * (uRot * aPos);
  gl_Position = vec4((q.xy - uCrop.xy) * uCrop.z, -q.z * 0.5, 1.0);
}`,je=`#version 300 es
precision highp float;
void main() {}`,Ke=`#version 300 es
precision highp float;
in vec3 vN; in vec3 vP;
uniform vec3 uCam;
out vec4 o;
void main() {
  vec3 n = normalize(vN);
  if (dot(n, uCam - vP) < 0.0) n = -n;
  o = vec4(n * 0.5 + 0.5, 1.0);
}`,ze=`#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`,De=`
uniform highp sampler2D uDepth;
uniform vec4 uLens;
uniform vec2 uSpan;
// How far from the camera a depth in the depth buffer lies, and where a pixel at that distance is.
float far(float d) { float z = d * 2.0 - 1.0; return 2.0 * uSpan.y * uSpan.x / ((uSpan.y + uSpan.x) - z * (uSpan.y - uSpan.x)); }
vec3 spot(vec2 px, vec2 size, float w) { vec2 c = px / size * 2.0 - 1.0; return vec3((c - uLens.zw) * w / uLens.xy, -w); }`,Je=`#version 300 es
precision highp float;
uniform sampler2D uFace;
uniform float uReach;        // how far around a point its neighbours count, in the craft's own units
${De}
out vec4 o;
vec3 facing(ivec2 p) { return normalize(texelFetch(uFace, p, 0).xyz * 2.0 - 1.0); }
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy), top = textureSize(uDepth, 0) - 1;
  vec2 size = vec2(top + 1);
  float d = texelFetch(uDepth, ip, 0).r;
  if (d >= 1.0) { o = vec4(1.0, 0.5, 0.0, 1.0); return; }
  float w = far(d);
  vec3 P = spot(gl_FragCoord.xy, size, w), N = facing(ip);
  // The reach is kept between 2 and 90 pixels on the screen, so the shade neither vanishes far off nor smears up close.
  float R = uReach, rpx = R * uLens.x / w * size.x * 0.5, k = clamp(rpx, 2.0, 90.0) / max(rpx, 1e-6);
  R *= k; rpx *= k;
  float spin = (float((ip.x & 3) * 4 + (ip.y & 3)) + 0.5) * 0.39269908, hid = 0.0;
  for (int i = 0; i < 14; i++) {
    float t = (float(i) + 0.5) / 14.0, a = spin + float(i) * 2.3999632;
    vec2 q = clamp(gl_FragCoord.xy + vec2(cos(a), sin(a)) * sqrt(t) * rpx, vec2(0.5), size - 0.5);
    float dq = texelFetch(uDepth, ivec2(q), 0).r;
    if (dq >= 1.0) continue;
    vec3 v = spot(q, size, far(dq)) - P;
    float l = length(v);
    hid += max(dot(N, v) / max(l, 1e-6) - 0.1, 0.0) * (1.0 - smoothstep(0.55 * R, R, l));
  }
  float shade = clamp(1.0 - hid / 14.0 * 2.2, 0.0, 1.0);
  // The bend, from the facing one pixel to each side (two of the canvas's). A neighbour on another surface (in front, or behind)
  // is not counted, or every outline would be drawn as a line.
  float px = 2.0 * w / (uLens.x * size.x), tol = max(0.01 * w, 7.0 * px), bend = 0.0;
  for (int j = 0; j < 4; j++) {
    ivec2 step1 = j == 0 ? ivec2(1, 0) : j == 1 ? ivec2(-1, 0) : j == 2 ? ivec2(0, 1) : ivec2(0, -1);
    ivec2 q = clamp(ip + step1, ivec2(0), top);
    float dq = texelFetch(uDepth, q, 0).r;
    vec3 m = dq < 1.0 && abs(far(dq) - w) < tol ? facing(q) : N;
    bend += j == 0 ? m.x : j == 1 ? -m.x : j == 2 ? m.y : -m.y;
  }
  o = vec4(shade, clamp(bend * 0.5, -1.0, 1.0) * 0.5 + 0.5, 0.0, 1.0);
}`,Qe=`#version 300 es
precision highp float;
uniform sampler2D uShade;
${De}
out vec4 o;
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy), top = textureSize(uShade, 0) - 1;
  vec4 c = texelFetch(uShade, ip, 0);
  float d = texelFetch(uDepth, ip, 0).r;
  if (d >= 1.0) { o = c; return; }
  float w = far(d), sum = 0.0, n = 0.0;
  for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
    ivec2 q = clamp(ip + ivec2(x, y), ivec2(0), top);
    float dq = texelFetch(uDepth, q, 0).r;
    float k = dq < 1.0 ? 1.0 - smoothstep(0.004, 0.02, abs(far(dq) - w) / w) : 0.0;
    sum += texelFetch(uShade, q, 0).r * k; n += k;
  }
  o = vec4(n > 0.0 ? sum / n : c.r, c.g, 0.0, 1.0);
}`,de=1024,Le=(t,r=de,i=1)=>t?`
uniform highp sampler2D uShadow;
float reached(vec2 uv, float depth) {
  vec2 t = uv * vec2(${r*i}.0, ${r}.0) - 0.5, f = fract(t);
  ivec2 i = ivec2(floor(t)), lo = ivec2(0), hi = ivec2(${r*i-1}, ${r-1});
  float a = step(depth, texelFetch(uShadow, clamp(i, lo, hi), 0).r);
  float b = step(depth, texelFetch(uShadow, clamp(i + ivec2(1, 0), lo, hi), 0).r);
  float c = step(depth, texelFetch(uShadow, clamp(i + ivec2(0, 1), lo, hi), 0).r);
  float d = step(depth, texelFetch(uShadow, clamp(i + ivec2(1, 1), lo, hi), 0).r);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`:`
uniform highp sampler2DShadow uShadow;
float reached(vec2 uv, float depth) { return texture(uShadow, vec3(uv, depth)); }`,Ze=`#version 300 es
void main() {
  gl_Position = vec4(float(gl_VertexID == 1) * 4.0 - 1.0, float(gl_VertexID == 2) * 4.0 - 1.0, 0.0, 1.0);
}`,We=(t,r,i)=>`#version 300 es
precision highp float;
${Le(t,r,i)}
out vec4 o;
void main() { o = vec4(vec3(reached(vec2(0.5), 0.5)), 1.0); }`,Ne=(t,r=de,i=1)=>`#version 300 es
precision highp float;
in vec3 vN; in vec3 vP; in vec3 vO; in vec3 vCol; in vec3 vMat; in vec2 vUv;
uniform mat3 uRot;
uniform mat3 uLight;
uniform vec3 uSun;          // toward the Sun
uniform vec3 uEarth;        // toward the middle of the Earth
uniform float uGrain;       // how fine the creases of foil are for this craft
uniform float uExposure;
uniform float uShadows;     // 1 with the Sun's depth picture, 0 without
uniform vec3 uCam;
uniform float uGround;      // 1 where the scene stands on the Moon: grey ground below instead of the Earth
uniform vec2 uBias;         // a point is lifted this far off its surface, and this far toward the Sun, before the depth picture is asked
${i>1?`uniform vec3 uCrop;          // the enlarged picture: its middle and its enlargement
uniform sampler2D uAO;       // shade of the surroundings (r) and bend (g), seen from the camera, at half the canvas size
uniform float uAOon;
uniform vec2 uAOstep;        // one canvas pixel, as a share of the whole
`:""}${Le(t,r,i)}
out vec4 o;

const float PI = 3.14159265;
const vec3 SUNLIGHT = vec3(1.0, 0.965, 0.91);
const vec3 EARTHLIGHT = ${i>1?"vec3(0.062, 0.076, 0.104)":"vec3(0.05, 0.072, 0.118)"};      // on a white surface that looks straight down

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
vec3 crinkle(vec3 p) { return vec3(noise(p), noise(p + 17.3), noise(p + 41.7)) - 0.5; }
// Creased foil is broken into small flat facets, each leaning its own way. This gives the lean of the
// facet a point is on; edge is 0 on a crease and grows away from it.
vec3 facets(vec3 p, out float edge) {
  vec3 i = floor(p), f = fract(p), lean = vec3(0.0), arm = vec3(0.0);
  float d1 = 9.0, d2 = 9.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 r = g + hash3(i + g) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; lean = hash3(i + g + 19.7) - 0.5; arm = r; } else if (d < d2) { d2 = d; }
  }
  edge = sqrt(d2) - sqrt(d1);
  return ${i>1?"lean * 0.42 - arm * 1.15":"lean"};
}
${i>1?`// How steep small craters make the ground at a place: one crater, or none, to each square of a grid with sides of cell metres.
vec2 pits(vec2 p, float cell, float share) {
  p /= cell;
  vec2 i = floor(p), f = p - i, sum = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(float(x), float(y));
    vec3 h = hash3(vec3(i + c, cell * 7.31));
    if (h.z > share) continue;
    float R = 0.09 + 0.3 * h.z / share;                     // its radius
    vec2 d = f - (c + 0.3 + 0.4 * h.xy);
    float len = length(d), r = len / R;
    if (r > 1.9) continue;
    float deep = 0.07 + 0.55 * h.x * h.x * h.x;             // most are old and worn, a few fresh and steep
    float wall = deep * r * (1.0 - smoothstep(0.9, 1.08, r)), rim = 0.4 * deep * exp(-(r - 1.0) * 3.4) * smoothstep(0.94, 1.12, r) * (1.0 - smoothstep(1.6, 1.9, r));
    sum += d / max(len, 1e-4) * (wall - rim);
  }
  return sum;
}
// How much of a pixel a fine line covers: d metres from its middle, w metres to its edge, pix metres to a pixel.
float ruled(float d, float w, float pix) { float e = max(pix * 0.75, w * 0.25); return (1.0 - smoothstep(w - e, w + e, d)) * min(1.0, 2.0 * w / max(pix, 1e-5)); }`:""}
// How much of the Sun reaches this point past the craft's own parts.
${i>1?`
float softly(vec2 at, float depth, float side) {
  float sum = 0.0;
  at = clamp(at, vec2(${(2.5/r).toFixed(6)}), vec2(${(1-2.5/r).toFixed(6)}));
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) sum += reached((at + vec2(float(x), float(y)) / ${r}.0 + vec2(side, 0.0)) * vec2(0.5, 1.0), depth);
  return sum / 9.0;
}
float lit(vec3 p, vec3 n) {
  if (uShadows < 0.5) return 1.0;
  float k = 0.97 / uCrop.z, m = 9.0, close = 1.0;
  if (k < 0.8) {
    vec3 q = uLight * (p + n * uBias.x * (k + 0.03));
    vec2 c = (q.xy - uCrop.xy) * uCrop.z;
    m = max(abs(c.x), abs(c.y));
    if (m < 0.97) close = softly(c * 0.5 + 0.5, 0.5 - q.z * 0.25 - uBias.y * (k + 0.03), 1.0);
    if (m < 0.86) return close;
  }
  vec3 q = uLight * (p + n * uBias.x);
  float whole = softly(q.xy * 0.97 * 0.5 + 0.5, 0.5 - q.z * 0.25 - uBias.y, 0.0);
  return m < 0.97 ? mix(close, whole, smoothstep(0.86, 0.97, m)) : whole;
}`:`
float lit(vec3 p, vec3 n) {
  if (uShadows < 0.5) return 1.0;
  vec3 q = uLight * (p + n * uBias.x);
  vec3 s = vec3(q.xy * 0.97 * 0.5 + 0.5, 0.5 - q.z * 0.25 - uBias.y);
  float sum = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) sum += reached(s.xy + vec2(float(x), float(y)) / ${r}.0, s.z);
  return sum / 9.0;
}`}
float dGGX(float ndh, float a) { float a2 = a * a, d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
float gSmith(float ndv, float ndl, float rough) { float k = (rough + 1.0) * (rough + 1.0) / 8.0; return (ndv / (ndv * (1.0 - k) + k)) * (ndl / (ndl * (1.0 - k) + k)); }
// What a mirror-like surface sees in the direction r: the lit Earth below, sea and cloud, and black space above.
vec3 world(vec3 r, float blur) {
  float down = dot(r, uEarth);
  float e = smoothstep(0.22 - blur, 0.22 + blur, down);
  float c = noise(r * 2.3 + 5.0) * 0.65 + noise(r * 5.7 + 11.0) * 0.35;
  vec3 sharp = mix(vec3(0.045, 0.11, 0.27), vec3(0.5, 0.53, 0.58), smoothstep(0.42, 0.7, c));
  vec3 ground = mix(sharp, vec3(0.17, 0.26, 0.43), clamp(blur * 2.2, 0.0, 1.0));
  float rim = smoothstep(0.22 - blur - 0.07, 0.22, down) * (1.0 - smoothstep(0.22, 0.36 + blur, down));
  // Standing on the Moon, the lower half of what a mirror sees is sunlit dust.
  if (uGround > 0.5) return vec3(0.115, 0.11, 0.104) * smoothstep(-blur, blur, down) * (0.6 + 0.4 * c);
  return ground * e + vec3(0.22, 0.42, 0.9) * rim * 0.55;
}

void main() {
  vec3 V = normalize(uCam - vP);
  vec3 flatN = normalize(vN);
  float inside = 0.0;
  if (dot(flatN, V) < 0.0) { flatN = -flatN; inside = 1.0; }      // the back of a thin shell
  vec3 n = flatN;
  float kind = floor(vMat.z + 0.01), par = vMat.z - kind;
  vec3 albedo = vCol;
  float metal = vMat.x, rough = vMat.y;
  vec3 f0 = mix(vec3(0.04), albedo, metal);
  float matte = 1.0 - metal;
  float wide = 0.0;                                   // a second, broad sheen (foil)
  float glint = 8.0;                                  // how bright the Sun's own mirror image may get
  float blur = 0.03 + rough * 0.6;                    // how soft a mirror it is
  vec3 through = vec3(0.0);                           // light that comes through from the far side
  vec2 fw = fwidth(vUv), cell = abs(fract(vUv) - 0.5);
  float tiny = max(fw.x, fw.y);
  float speck = 0.95 + 0.1 * noise(vO * uGrain * 0.35);
${i>1?`
  // For a close look everything is measured in metres: how much of the craft one pixel covers, and the two
  // directions of the pattern on the surface, with the length of one of its fields.
  vec3 at = vO * uGrain / 6.5, stepX = dFdx(at), stepY = dFdy(at);
  float pix = max(length(stepX), length(stepY));
  vec2 ux = dFdx(vUv), uy = dFdy(vUv), field = vec2(1e3);
  float det = ux.x * uy.y - uy.x * ux.y;
  vec3 du = vec3(0.0), dv = vec3(0.0);
  if (abs(det) > 1e-14) {
    du = (stepX * uy.y - stepY * ux.y) / det; dv = (stepY * ux.x - stepX * uy.x) / det;
    field = vec2(length(du), length(dv));
    du = uRot * du / field.x; dv = uRot * dv / field.y;
  }
  vec2 off = (0.5 - cell) * field, side = sign(fract(vUv) - 0.5);      // metres to the nearest seam, and on which side it lies
`:""}
  if (inside > 0.5) {
    albedo = vec3(0.07) + albedo * 0.1; f0 = vec3(0.04); matte = 1.0; rough = 0.7; blur = 0.5;
  } else if (kind == 1.0) {
    // Solar cells: near-black blue tiles under glass, fine lines between them.
    vec2 ln = smoothstep(vec2(0.468) - fw, vec2(0.468) + fw, cell);
    float far = smoothstep(0.22, 0.7, tiny);
    float line = mix(max(ln.x, ln.y), 0.1, far);${i>1?`
    // From near: a hairline gap between the cells, cut corners, and two thin silver leads over each.
    float gap = max(ruled(off.x, 0.006, pix), ruled(off.y, 0.006, pix));
    // The cut corners take a share of a pixel no larger than their own: from afar they are a faint tint, not a fill.
    float cut = (1.0 - smoothstep(0.0, max(pix, 0.004), off.x + off.y - 0.035)) * (1.0 - smoothstep(0.008, 0.06, pix)) + 0.03 * smoothstep(0.008, 0.06, pix);
    line = max(gap, cut * 0.9);
    // A thin blanket folds every fifth row of cells: a hinge line across it.
    if (par > 0.25) { float row = abs(fract(vUv.y / 5.0 + 0.5) - 0.5) * 5.0 * field.y; line = max(line, ruled(row, 0.01, pix) * 0.8); }
    float leads = max(ruled(abs(cell.x - 0.24) * field.x, 0.0022, pix), 0.0) * (1.0 - line);`:""}
    float tint = mix(hash(vec3(floor(vUv), 3.0)), 0.5, far);${i>1?`
    // No two panels of cells were made in one batch: from afar, where the cells blur, each panel keeps a shade of its own.
    float batch = hash(vec3(floor(vUv / vec2(10.0, 5.0)), 29.0));
    tint = mix(tint, 0.5 + (batch - 0.5) * 0.9, far);`:""}
    // Between the cells: bare metal on a rigid panel, amber film on a thin blanket.
    vec3 between = par > 0.25 ? vec3(0.34, 0.17, 0.035) : vec3(0.11, 0.12, 0.14);
    albedo = mix(albedo * (0.75 + 0.5 * tint), between, line * (par > 0.25 ? 0.6 : 0.45));
    f0 = vec3(0.05, 0.055, 0.07);
    rough = mix(rough, 0.4, line);${i>1?`
    albedo = mix(albedo, vec3(0.42, 0.43, 0.45), leads * 0.7);`:""}
    // No blanket or panel is perfectly flat, so the sheen is never one even tone.
    vec3 q = vO * uGrain;
    vec3 wave = crinkle(q * 0.045 + 3.0) * (par > 0.25 ? 0.16 : 0.07) + crinkle(q * 0.19 + 31.0) * 0.05;
    n = normalize(n + uRot * wave);${i>1?`
    // Each panel of cells lies in a plane of its own, a little off its neighbours: each mirrors its own piece of the sky.
    n = normalize(n + uRot * (hash3(vec3(floor(vUv / vec2(10.0, 5.0)), 31.0)) - 0.5) * (par > 0.25 ? 0.07 : 0.03));`:""}
    wide = 0.24;                                        // the glass has a haze about the Sun's image
    blur = 0.06;
    glint = 1.5;
  } else if (kind == 2.0) {
    // Foil blanket: creased into facets, each a small mirror of its own.
    float edge, edge2;
${i>1?`
    // From near: wide billows, hand-wide facets in them, finger-wide creases in those. Each size gives way to a
    // broader sheen where a pixel holds too many of them to tell apart.
    float mid = smoothstep(0.03, 0.11, pix), small = smoothstep(0.1, 0.4, pix), fine = smoothstep(0.009, 0.035, pix);
    // One size stands out, the next is pressed in, so that no two creases meet alike.
    // Real blankets are pulled fairly flat: long soft billows, a few creases across them, the finest wrinkles only for a near eye.
    vec3 warp = at + crinkle(at * 1.3) * 0.35;
    vec3 billow = crinkle(at * 0.55 + 7.0) + crinkle(at * 1.7 + 2.0) * 0.55;
    vec3 lean = facets(warp * vec3(3.1, 2.2, 3.6), edge) * (0.55 - 0.4 * mid);
    vec3 wrinkle = crinkle(at * 9.0) * 0.4 * (1.0 - mid) + crinkle(at * 30.0) * 0.25 * (1.0 - fine);
    edge2 = 1.0;
    n = normalize(n + uRot * ((billow * (0.08 + 0.18 * par) + lean * (0.06 + 0.22 * par) + wrinkle * (0.03 + 0.1 * par)) * (1.0 - 0.6 * small)));
    float fold = (1.0 - smoothstep(0.0, 0.05, edge)) * (1.0 - mid) * 0.5;`:`
    vec3 p = vO * uGrain * 0.3;
    float small = smoothstep(0.25, 0.9, length(fwidth(p)));     // facets too small to tell apart
    vec3 lean = facets(p, edge) * 0.55 + facets(p * 2.7 + 13.0, edge2) * 0.45;
    vec3 soft = crinkle(p * 1.3 + 7.0) + 0.5 * crinkle(p * 4.1);
    n = normalize(n + uRot * ((lean * (0.12 + 0.75 * par) + soft * (0.1 + 0.5 * par)) * (1.0 - 0.6 * small)));
    float fold = (1.0 - smoothstep(0.0, 0.05, min(edge, edge2 * 0.6))) * (1.0 - small);`}
    albedo *= 1.0 - 0.25 * fold;
    f0 = albedo;
    matte = 0.22 + 0.2 * par;                           // creased at every size, down to the finest: part of its light is scattered evenly
    rough = mix(rough, 0.5, fold);
    wide = mix(0.5, 0.85, small);
    blur = 0.14 + 0.3 * small;
    glint = 4.0;${i>1?`
    // Up close it is a crumpled mirror: little of its light is scattered evenly, and each facet shows its own piece of
    // the sky, bright where it catches the Sun or the Earth, dark where it faces space. Further off, the broad sheen.
    matte = mix(0.08 + 0.1 * par, matte + 0.08, mid); wide = mix(0.3, 0.75, mid); blur = mix(0.045, blur + 0.18, mid); glint = mix(7.0, 4.0, mid);`:""}
  } else if (kind == 3.0) {
    // Ribs and bays: darker lines across a plain surface.
    vec2 ln = smoothstep(vec2(0.44) - fw, vec2(0.44) + fw, cell);
    float line = mix(max(ln.x, ln.y), 0.2, smoothstep(0.3, 0.85, tiny));
    ${i>1?"line = max(ruled(off.x, min(0.05 * field.x, 0.03), pix), ruled(off.y, min(0.05 * field.y, 0.03), pix)); n = normalize(n + (side.x * du * exp(-off.x / 0.03) + side.y * dv * exp(-off.y / 0.03)) * 0.4 * (1.0 - smoothstep(0.01, 0.06, pix)));":""}
    albedo *= mix(1.0, 0.45, line) * speck;
  } else if (kind == 4.0) {
    // Seams: fine lines where sheets of cloth or panels meet; no two sheets quite the same shade.
    vec2 ln = smoothstep(vec2(0.472) - fw, vec2(0.472) + fw, cell);
    float far = smoothstep(0.2, 0.6, tiny);
    float line = mix(max(ln.x, ln.y), 0.06, far);
    float shade = mix(hash(vec3(floor(vUv), 5.0)), 0.5, far);
${i>1?`
    float close = 1.0 - smoothstep(0.012, 0.09, pix);
    if (metal < 0.2 && vMat.y > 0.7) {
      // Cloth blankets: tucked in along their seams, softly wrinkled, a stitched edge beside each seam.
      line = max(ruled(off.x, 0.012, pix), ruled(off.y, 0.012, pix));
      n = normalize(n + (side.x * du * exp(-off.x / 0.075) + side.y * dv * exp(-off.y / 0.075)) * 0.38 * close
        + uRot * (crinkle(at * 2.6) * 0.07 + crinkle(at * 9.0 + 3.0) * 0.06 + crinkle(at * 31.0 + 8.0) * 0.05 * (1.0 - smoothstep(0.004, 0.02, pix))) * close);
      float stitch = max(ruled(abs(off.x - 0.045), 0.0035, pix) * step(0.35, fract(vUv.y * field.y * 14.0)), ruled(abs(off.y - 0.045), 0.0035, pix) * step(0.35, fract(vUv.x * field.x * 14.0)));
      line = max(line, stitch * 0.45);
    } else {
      // Panels: a narrow joint with a little bevel, a row of small fasteners along it.
      line = max(ruled(off.x, 0.006, pix), ruled(off.y, 0.006, pix));
      n = normalize(n + (side.x * du * exp(-off.x / 0.012) + side.y * dv * exp(-off.y / 0.012)) * 0.5 * (1.0 - smoothstep(0.004, 0.02, pix)));
      if (par > 0.2 && par < 0.4) {
        // Debris shields: each plate bowed a little and set at its own slight angle, so that no two catch the Sun alike.
        vec2 c2 = fract(vUv) - 0.5;
        n = normalize(n + ((du * c2.x + dv * c2.y) * 0.16 + uRot * (hash3(vec3(floor(vUv), 17.0)) - 0.5) * 0.07) * close);
        shade = mix(shade, mix(shade, hash(vec3(floor(vUv), 23.0)), 0.5) * 1.3 - 0.15, close);
      }
      vec2 row = abs(fract(vUv * field / 0.14) - 0.5) * 0.14;
      float bolt = max(1.0 - smoothstep(0.006, 0.006 + max(pix, 0.001), length(vec2(off.x - 0.035, row.y))), 1.0 - smoothstep(0.006, 0.006 + max(pix, 0.001), length(vec2(off.y - 0.035, row.x))));
      line = max(line, bolt * 0.55 * (1.0 - smoothstep(0.004, 0.012, pix)));
    }`:""}
    albedo *= mix(1.0, 0.58 + 0.4 * par, line) * (0.93 + 0.12 * shade) * speck;${i>1?`
    if (metal < 0.2 && dot(albedo, vec3(0.333)) > 0.45) {
      float age = noise(at * 0.31 + 5.0) * 0.6 + noise(at * 1.3 + 2.0) * 0.4;
      albedo *= mix(vec3(1.0), vec3(0.93, 0.9, 0.82), smoothstep(0.45, 0.85, age)) * (0.96 + 0.06 * noise(at * 4.7));
    }`:""}
    // Polished plates are never quite in one plane: each mirrors its own piece of the sky.
    if (metal > 0.5) { n = normalize(n + uRot * (hash3(vec3(floor(vUv), 9.0)) - 0.5) * 0.16 * (1.0 - far)); f0 = albedo; }
  } else if (kind == 5.0) {
    // The back of a thin blanket of cells: amber film, hinge lines across it, and the Sun showing through.
    float ln = smoothstep(0.44 - fw.y, 0.44 + fw.y, cell.y);
    float line = mix(ln, 0.15, smoothstep(0.3, 0.85, fw.y));
    albedo *= mix(1.0, 0.6, line) * (0.9 + 0.2 * noise(vO * uGrain * 0.5));
    through = vCol * vec3(1.45, 1.25, 1.0) * 0.62 * (1.0 - 0.45 * line);
    f0 = vec3(0.05);
  } else if (kind == 6.0) {
    // Moon dust: grey, mottled, rough at every size. Wheel tracks and blast marks are in the corners' own color.
${i>1?`
    float m = noise(at * 0.045 + 2.0) * 0.45 + noise(at * 0.21 + 9.0) * 0.3 + noise(at * 1.3 + 4.0) * 0.25;
    albedo *= 0.72 + 0.56 * m;
    vec2 slope = vec2(0.0);
    if (pix < 3.0) slope += pits(at.xz, 17.0, 0.42) * (1.0 - smoothstep(0.9, 3.0, pix));
    if (pix < 1.1) slope += pits(at.xz + 37.0, 6.3, 0.4) * (1.0 - smoothstep(0.35, 1.1, pix));
    if (pix < 0.42) slope += pits(at.xz + 91.0, 2.1, 0.36) * (1.0 - smoothstep(0.13, 0.42, pix));
    if (pix < 0.15) slope += pits(at.xz + 13.0, 0.7, 0.36) * (1.0 - smoothstep(0.05, 0.15, pix));
    vec3 grit = crinkle(at * 0.55 + 1.0) * 0.12 + crinkle(at * 2.3 + 5.0) * 0.12 * (1.0 - smoothstep(0.1, 0.4, pix));
    if (pix < 0.1) grit += crinkle(at * 11.0) * 0.17 * (1.0 - smoothstep(0.02, 0.1, pix));
    if (pix < 0.022) grit += crinkle(at * 52.0) * 0.2 * (1.0 - smoothstep(0.005, 0.022, pix));
    n = normalize(n + uRot * (vec3(-slope.x, 0.0, -slope.y) + grit));`:`
    albedo *= 0.8 + 0.4 * noise(vO * uGrain * 0.1);`}
    rough = 1.0; f0 = vec3(0.02); blur = 0.6;
  } else if (kind == 7.0) {
    through = vCol; albedo = vec3(0.02); f0 = vec3(0.04); blur = 0.05;
  } else {
    albedo *= speck;${i>1?`
    if (metal < 0.2 && dot(albedo, vec3(0.333)) > 0.45) {
      float age = noise(at * 0.31 + 5.0) * 0.6 + noise(at * 1.3 + 2.0) * 0.4;
      albedo *= mix(vec3(1.0), vec3(0.94, 0.91, 0.84), smoothstep(0.5, 0.9, age)) * (0.97 + 0.05 * noise(at * 4.7));
    }`:""}
  }

  float ndv = max(dot(n, V), 0.03);
  float ndl = max(dot(n, uSun), 0.0);
  vec3 H = normalize(uSun + V);
  float ndh = max(dot(n, H), 0.0), vdh = max(dot(V, H), 0.0);
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - vdh, 5.0);
  float a = max(rough * rough, 0.012);
  float spec = dGGX(ndh, a) * gSmith(ndv, ndl, rough) / (4.0 * ndv);
  if (wide > 0.0) spec = mix(spec, dGGX(ndh, 0.4) * gSmith(ndv, ndl, 0.63) / (4.0 * ndv), wide);
  spec = min(spec, glint);

  float toSun = dot(flatN, uSun);
  float sun = toSun > 0.0 ? lit(vP, flatN) : 0.0;
  // Deep in a gap or a corner less of the light from around arrives; edges that stand out catch a little more.
  float ao = 1.0, bend = 0.0;${i>1?`
  if (uAOon > 0.5) { vec2 t = texture(uAO, gl_FragCoord.xy * uAOstep).rg; ao = t.r; bend = t.g * 2.0 - 1.0; }`:""}
  // The Sun. A white matte surface that faces it comes out as its own color.
  vec3 color = (albedo * matte + F * spec * PI) * ndl * sun * SUNLIGHT * mix(1.0, ao, 0.3);
  if (kind == 7.0) color += through * (0.75 + 0.5 * noise(vO * uGrain * 0.7));
  else if (toSun < 0.0 && through.r > 0.0) color += through * -toSun * lit(vP, -flatN) * SUNLIGHT;

  // The Earth, a wide light from below.
  float e = clamp(dot(n, uEarth) * 0.5 + 0.5, 0.0, 1.0);
  color += albedo * matte * mix(EARTHLIGHT, vec3(0.05, 0.048, 0.045), uGround) * e * e * e * ao;

  if (uGround > 0.5) color += albedo * matte * vec3(0.0125, 0.0123, 0.0125) * (0.7 + 0.3 * dot(n, -uEarth)) * ao;

  // What the surface mirrors.
  vec3 R = reflect(-V, n);
  vec3 Fr = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - ndv, 5.0);
  vec3 seen = world(R, blur);${i>1?`
  if (kind == 2.0) seen = mix(seen, vec3(dot(seen, vec3(0.3, 0.5, 0.2))), 0.35);`:""}
  color += seen * Fr * (1.0 - 0.45 * rough) * mix(1.0, ao, 0.7);

  // A trace of light from everywhere else, so no part is a hole in the picture.
  color += albedo * max(matte, 0.3) * ${i>1?"0.022":"0.004"} * ao;
  color *= clamp(1.0 + 0.4 * bend, 0.65, 1.3);

  // A camera's answer to light: straight up to the brights, then a soft shoulder.
  vec3 c = min(color * uExposure * 1.05, vec3(8.0));
  c = mix(c, 0.72 + 0.28 * tanh((c - 0.72) / 0.28), step(vec3(0.72), c));
  o = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;function et(){try{return sessionStorage.getItem("sky-shadows")==="hand"?["hand","hardware"]:null}catch{return null}}function rt(t={}){const r=document.createElement("canvas"),i=t.shadow||de,d=t.close?2:1,g=t.make?{...Ue,...t.make}:Ue;let e=null;try{e=r.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!0,depth:!0,stencil:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"})}catch{e=null}if(!e)return null;const X=e.getExtension("KHR_parallel_shader_compile"),M=e.createTexture();e.bindTexture(e.TEXTURE_2D,M),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,i*d,i,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_FUNC,e.LEQUAL);const $=k=>{e.bindTexture(e.TEXTURE_2D,M),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,k?e.NEAREST:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,k?e.NEAREST:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,k?e.NONE:e.COMPARE_REF_TO_TEXTURE)};$(!1);const C=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,C),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,M,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE);const _=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;e.bindFramebuffer(e.FRAMEBUFFER,null);const u=(k,T)=>{const A=(H,K)=>{const i0=e.createShader(H);return e.shaderSource(i0,K),e.compileShader(i0),i0},B=e.createProgram(),F=A(e.VERTEX_SHADER,k),N=A(e.FRAGMENT_SHADER,T);return e.attachShader(B,F),e.attachShader(B,N),e.linkProgram(B),{p:B,a:F,b:N}},y=k=>!X||!!e.getProgramParameter(k.p,X.COMPLETION_STATUS_KHR),p=k=>!!e.getProgramParameter(k.p,e.LINK_STATUS),h=k=>{e.deleteProgram(k.p),e.deleteShader(k.a),e.deleteShader(k.b)},s=(k,T)=>{let A=null,B=null,F=!1;try{if($(k),A=e.createTexture(),e.bindTexture(e.TEXTURE_2D,A),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,2,1,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),B=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,B),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,A,0),e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){e.useProgram(T),e.uniform1i(e.getUniformLocation(T,"uShadow"),0),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,M),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.disable(e.BLEND),e.depthMask(!0),[1,.25].forEach((H,K)=>{e.bindFramebuffer(e.FRAMEBUFFER,C),e.viewport(0,0,i*d,i),e.clearDepth(H),e.clear(e.DEPTH_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,B),e.viewport(K,0,1,1),e.drawArrays(e.TRIANGLES,0,3)});const N=new Uint8Array(8).fill(127);e.readPixels(0,0,2,1,e.RGBA,e.UNSIGNED_BYTE,N),F=N[0]>250&&N[4]<5}}catch{F=!1}return e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearDepth(1),A&&e.deleteTexture(A),B&&e.deleteFramebuffer(B),F},l=t.ask||et()||["hardware","hand"];function*o(){const k=u(Ye,je);let T="none",A=null;if(_)for(const F of l){if(F!=="hardware"&&F!=="hand")break;const N=F==="hand",H=u(Ze,We(N,i,d)),K=X?u(ue,Ne(N,i,d)):null;yield H;const i0=p(H)&&s(N,H.p);if(h(H),i0){T=F,A=K;break}K&&h(K)}if($(T==="hand"),A||(A=u(ue,Ne(T==="hand",i,d))),yield A,yield k,!p(A)||!p(k))throw new Error("shader");let B=null;if(d>1){const F=[u(ue,Ke),u(ze,Je),u(ze,Qe)];for(const N of F)yield N;F.every(p)?B={face:F[0].p,shade:F[1].p,soft:F[2].p}:F.forEach(h)}return{way:T,main:A.p,sun:k.p,look:B}}const a=o();let n="wait",f=null,m=0,c="",v=!1,b=null,w=null,x=null,R=null,E=null;function P(k){if(n!=="wait")return!0;try{for(;;){if(f&&!k&&!y(f))return!1;const T=a.next();if(T.done){({way:c,main:b,sun:w,look:E}=T.value),v=c!=="none";const A=(B,F)=>Object.fromEntries(F.map(N=>[N,e.getUniformLocation(B,N)]));if(x=A(b,["uRot","uLight","uSun","uEarth","uGrain","uExposure","uShadows","uShadow","uCam","uLens","uSpan","uGround","uBias","uCrop","uAO","uAOon","uAOstep"]),R=A(w,["uRot","uLight","uCrop"]),E&&(E.uFace=A(E.face,["uRot","uCam","uLens","uSpan"]),E.uShade=A(E.shade,["uDepth","uFace","uLens","uSpan","uReach"]),E.uSoft=A(E.soft,["uShade","uDepth","uLens","uSpan"])),!t.ask)try{sessionStorage.setItem("sky-shadows",c)}catch{}return n="ready",!0}if(f=T.value,!k&&!X)return!1}}catch{return n="failed",!0}}const L=()=>{m=0,P(!1)||(m=setTimeout(L,X?24:40))};L();let U=null;const q=(k,T,A,B,F,N,H=!1)=>{e.bindTexture(e.TEXTURE_2D,k),e.texImage2D(e.TEXTURE_2D,0,T,A,B,0,F,N,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,H?e.LINEAR:e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,H?e.LINEAR:e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)},Y=(k,T)=>{if(U||(U={w:0,h:0,depth:e.createTexture(),face:e.createTexture(),shade:e.createTexture(),soft:e.createTexture(),fbFace:e.createFramebuffer(),fbShade:e.createFramebuffer(),fbSoft:e.createFramebuffer(),ok:!1},q(U.soft,e.RGBA8,1,1,e.RGBA,e.UNSIGNED_BYTE,!0)),!k||U.w===k&&U.h===T)return U;q(U.depth,e.DEPTH_COMPONENT24,k,T,e.DEPTH_COMPONENT,e.UNSIGNED_INT),q(U.face,e.RGBA8,k,T,e.RGBA,e.UNSIGNED_BYTE),q(U.shade,e.RGBA8,k,T,e.RGBA,e.UNSIGNED_BYTE),q(U.soft,e.RGBA8,k,T,e.RGBA,e.UNSIGNED_BYTE,!0);const A=(B,F,N)=>(e.bindFramebuffer(e.FRAMEBUFFER,B),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,F,0),N&&e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,N,0),e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE);return U.ok=A(U.fbFace,U.face,U.depth)&&A(U.fbShade,U.shade,null)&&A(U.fbSoft,U.soft,null),e.bindFramebuffer(e.FRAMEBUFFER,null),U.w=k,U.h=T,U},u0={};let r0=null;const Q=k=>{if(u0[k])return u0[k];V=t.fine||1;const T=g[k]();V=1;const A=e.createVertexArray(),B=e.createBuffer();e.bindVertexArray(A),e.bindBuffer(e.ARRAY_BUFFER,B),e.bufferData(e.ARRAY_BUFFER,T.v,e.STATIC_DRAW),T.index&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,T.index,e.STATIC_DRAW));const F=b0*4;return[[0,3,0],[1,3,12],[2,3,24],[3,3,36],[4,2,48]].forEach(([N,H,K])=>{e.enableVertexAttribArray(N),e.vertexAttribPointer(N,H,e.FLOAT,!1,F,K)}),e.bindVertexArray(null),u0[k]={vao:A,index:!!T.index,count:T.count,cast:T.cast,radius:T.radius,marks:T.marks,bias:T.bias,v:t.close?T.v:null,list:t.close&&T.index?T.index:null}},j={canvas:r,kinds:Object.keys(g),marks:k=>{const T=(Array.isArray(k)?k:[k]).map(Q);return{radius:T[0].radius,marks:Object.assign({},...T.map(A=>A.marks))}},corners:k=>({step:b0,lists:(Array.isArray(k)?k:[k]).map(T=>Q(T).v).filter(Boolean)}),hit(k,T,A){const[B,F,N]=T,[H,K,i0]=A;let m0=1/0,d0=0,U0=0,h0=0;for(const T0 of(Array.isArray(k)?k:[k]).map(Q)){const t0=T0.v,v0=T0.list,g0=T0.count;if(t0)for(let s0=0;s0<g0;s0+=3){const z0=(v0?v0[s0]:s0)*b0,D0=(v0?v0[s0+1]:s0+1)*b0,D=(v0?v0[s0+2]:s0+2)*b0,G=t0[z0],Z=t0[z0+1],W=t0[z0+2],E0=t0[D0]-G,B0=t0[D0+1]-Z,C0=t0[D0+2]-W,I0=t0[D]-G,G0=t0[D+1]-Z,X0=t0[D+2]-W,he=K*X0-i0*G0,pe=i0*I0-H*X0,me=H*G0-K*I0,W0=E0*he+B0*pe+C0*me;if(W0>-1e-14&&W0<1e-14)continue;const ee=1/W0,te=B-G,oe=F-Z,ae=N-W,ne=(te*he+oe*pe+ae*me)*ee;if(ne<0||ne>1)continue;const ve=oe*C0-ae*B0,be=ae*E0-te*C0,xe=te*B0-oe*E0,ke=(H*ve+K*be+i0*xe)*ee;if(ke<0||ne+ke>1)continue;const re=(I0*ve+G0*be+X0*xe)*ee;re>1e-5&&re<m0&&(m0=re,d0=B0*X0-C0*G0,U0=C0*I0-E0*X0,h0=E0*G0-B0*I0)}}if(m0===1/0)return null;const Z0=d0*H+U0*K+h0*i0>0?-1:1,R0=(Math.hypot(d0,U0,h0)||1)*Z0;return{t:m0,n:[d0/R0,U0/R0,h0/R0]}},get shadows(){return c},ready:()=>n==="ready",failed:()=>n==="failed",lost:()=>e.isContextLost(),draw(k,T,A,B,F={}){if(n==="wait"&&(clearTimeout(m),P(!0)),n!=="ready"||e.isContextLost())return!1;const N=(Array.isArray(k)?k:[k]).map(Q),H=N[0],K=D=>{e.bindVertexArray(D.vao),D.index?e.drawElements(e.TRIANGLES,D.count,e.UNSIGNED_INT,0):e.drawArrays(e.TRIANGLES,0,D.count)},i0=Math.max(8,Math.round(F.px||64)),m0=Math.max(8,Math.round(F.width||i0)),d0=Math.max(8,Math.round(F.height||i0)),U0=F.spots||[[0,0]];(r.width!==m0||r.height!==d0)&&(r.width=m0,r.height=d0);const h0=x0(A),Z0=F.up?x0(F.up):Math.abs(h0[1])>.95?[1,0,0]:[0,1,0],R0=x0(A0(Z0,h0)),T0=A0(h0,R0),t0=[R0[0],T0[0],h0[0],R0[1],T0[1],h0[1],R0[2],T0[2],h0[2]];e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.disable(e.CULL_FACE),e.disable(e.BLEND);let v0=[0,0,.97];if(d>1&&F.near){const D=F0(t0,F0(T,F.near.at)),G=Math.max(.97,.97/F.near.size);v0=[D[0],D[1],G]}if(v){const D=M0(t0,T),G=[String(k),...D,...v0];if(!r0||r0.length!==G.length||G.some((Z,W)=>W?Math.abs(Z-r0[W])>1e-7:Z!==r0[W])){e.bindFramebuffer(e.FRAMEBUFFER,C),e.viewport(0,0,i*d,i),e.clearDepth(1),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(w),e.uniformMatrix3fv(R.uRot,!1,T),e.uniformMatrix3fv(R.uLight,!1,t0);for(let Z=0;Z<d;Z++){e.viewport(Z*i,0,i,i),e.uniform3fv(R.uCrop,Z?v0:[0,0,.97]);for(const W of N)W.cast&&(e.bindVertexArray(W.vao),e.drawArrays(e.TRIANGLES,0,W.cast))}e.bindFramebuffer(e.FRAMEBUFFER,null),r0=G}}const g0=F.cams||(F.cam?[F.cam]:null),s0=F.eye||Ve;let z0=!1;if(E&&g0&&g0.length===1&&F.shade!==!1){const D=Y(Math.ceil(m0/2),Math.ceil(d0/2)),G=g0[0];if(D.ok){e.bindFramebuffer(e.FRAMEBUFFER,D.fbFace),e.viewport(0,0,D.w,D.h),e.clearColor(.5,.5,1,1),e.clearDepth(1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(E.face),e.uniformMatrix3fv(E.uFace.uRot,!1,T),e.uniform3fv(E.uFace.uCam,G.at),e.uniform4f(E.uFace.uLens,G.lens[0],G.lens[1],G.shift?G.shift[0]:0,G.shift?G.shift[1]:0),e.uniform2f(E.uFace.uSpan,G.span[0],G.span[1]),N.forEach(K),e.bindVertexArray(null),e.disable(e.DEPTH_TEST);const Z=W=>{e.uniform4f(W.uLens,G.lens[0],G.lens[1],G.shift?G.shift[0]:0,G.shift?G.shift[1]:0),e.uniform2f(W.uSpan,G.span[0],G.span[1])};e.bindFramebuffer(e.FRAMEBUFFER,D.fbShade),e.useProgram(E.shade),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,D.depth),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,D.face),e.uniform1i(E.uShade.uDepth,2),e.uniform1i(E.uShade.uFace,3),Z(E.uShade),e.uniform1f(E.uShade.uReach,.7/H.radius),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,D.fbSoft),e.useProgram(E.soft),e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,D.shade),e.uniform1i(E.uSoft.uShade,4),e.uniform1i(E.uSoft.uDepth,2),Z(E.uSoft),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.enable(e.DEPTH_TEST),z0=!0}}e.viewport(0,0,m0,d0),e.clearColor(0,0,0,0),e.clearDepth(1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(b),e.uniformMatrix3fv(x.uRot,!1,T),e.uniformMatrix3fv(x.uLight,!1,t0),e.uniform3fv(x.uSun,h0),e.uniform3fv(x.uEarth,x0(B)),e.uniform1f(x.uGrain,H.radius*6.5),e.uniform1f(x.uExposure,F.exposure||1),e.uniform1f(x.uShadows,v?1:0),e.uniform1f(x.uGround,F.ground?1:0),e.uniform2f(x.uBias,H.bias[0],H.bias[1]),x.uCrop&&e.uniform3fv(x.uCrop,v0),x.uAO&&(e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,Y(0,0).soft),e.uniform1i(x.uAO,1),e.uniform1f(x.uAOon,z0?1:0),e.uniform2f(x.uAOstep,1/m0,1/d0));const D0=D=>{e.uniform3fv(x.uCam,D.at),e.uniform4f(x.uLens,D.lens[0],D.lens[1],D.shift?D.shift[0]:0,D.shift?D.shift[1]:0),e.uniform2f(x.uSpan,D.span[0],D.span[1])};if(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,M),e.uniform1i(x.uShadow,0),g0){e.viewport(0,0,m0,d0);for(const D of g0)D0(D),N.forEach(K)}else{const D=Math.sqrt(s0*s0-1)*.97;D0({at:[0,0,s0],lens:[D,D],span:[s0-1.06,s0+1.06]});for(const[G,Z,W]of U0){const E0=Math.max(2,Math.round(W||i0));e.viewport(Math.round(G),d0-E0-Math.round(Z),E0,E0),N.forEach(K)}}return e.bindVertexArray(null),!0},warm(k,T=16){if(n!=="ready")return!1;const A=j.draw(k,[1,0,0,0,1,0,0,0,1],[0,0,1],[0,-1,0],{px:T});return e.flush(),A},destroy(){clearTimeout(m);const k=e.getExtension("WEBGL_lose_context");k&&k.loseContext()}};return j}export{ot as about,at as join,nt as kit,tt as spin,rt as studio};
