// Picture books of the outside: one page for each elevation, or one elevation in detail.
const INK=[34,38,42],MUTE=[96,102,108],W=297,HH=210,M=10;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// name, camera, target, lens (or the width to show, in degrees), and clear: leave out the neighbours where they would stand in the way
const AT={corner:{at:[640,-500,205],to:[185,125,108],fov:40},low:{at:[560,-520,78],to:[190,90,112],fov:44},left:{at:[-330,-560,190],to:[150,120,105],fov:42,clear:1},
 front:{at:[205,-800,125],to:[205,0,118],wide:45},north:{at:[1330,300,190],to:[180,305,88],wide:44,clear:1},rear:{at:[150,1640,190],to:[150,500,92],wide:27,clear:1},south:{at:[-1080,300,190],to:[150,310,88],wide:44,clear:1},rearc:{at:[800,1260,330],to:[170,390,90],fov:38,clear:1},top:{at:[470,-330,980],to:[178,300,60],fov:44,clear:1}};
const aim=(o,r)=>o.wide?{...o,fov:Math.max(23,2*Math.atan(Math.tan(o.wide*Math.PI/360)/r)*180/Math.PI)}:o;
function book(){const D=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});
 const T=(s,x,y,z=9,o={})=>{D.setFont('helvetica',o.b?'bold':'normal');D.setFontSize(z);D.setTextColor(...(o.c||INK));D.text(s,x,y,{align:o.a||'left',maxWidth:o.w,lineHeightFactor:1.25})};
 const sw=(h,x,y,w,q)=>{D.setFillColor(...rgb(h));D.setDrawColor(150,150,150);D.setLineWidth(.15);D.rect(x,y,w,q,'FD')};
 return{D,T,sw}}
export async function allElevations({STYLES,ROLES,palette,capture,wear,say,keys}){
 const{D,T,sw}=book(),n=keys.length,total=n*8+n;let done=0;
 const pic=(v,light,cap,x,y,w,h)=>{const px=w>130?1500:w>90?1100:760;D.addImage(capture(px,Math.round(px*h/w),{...aim(AT[v],w/h),light}),'JPEG',x,y,w,h,undefined,'FAST');T(cap,x,y+h+3.8,8,{c:MUTE})};
 for(const[i,k]of keys.entries()){const st=STYLES[k],p=palette(k);if(i)D.addPage();
  await say(`${st.n}, page ${i+1} of ${n}`,i/n);wear(k);
  T(`${i+1}. ${st.n}`,M,17,20,{b:1});T(st.d,M,23.5,9.5,{c:MUTE});T(p.name,166,12,8.5,{b:1});
  p.cols.forEach((h,j)=>{const x=166+j*31;sw(h,x,14.5,8,9);T(ROLES[j],x+9.4,18,7);T(h.toUpperCase(),x+9.4,22,7.5,{b:1})});
  const step=async(...a)=>{pic(...a);await say(`${st.n}, page ${i+1} of ${n}`,(i+(++done%8||8)/8)/n)};
  await step('corner','eve','Corner, evening',M,28,163,104);
  await step('front','day','Front, East road, day',M+166,28,111,49.4);await step('corner','night','Corner, night',M+166,82.6,111,49.4);
  const w=53,g=3,y=138.5,h=50;let x=M;for(const a of[['north','day','North side, day'],['rear','day','Rear, day'],['south','day','South side, day'],['top','day','From above, day'],['left','eve','Left corner, evening']]){await step(...a,x,y,w,h);x+=w+g}
  T('Uma Residence, Bengaluru',M,HH-6,8,{c:MUTE});T('Outside look only. Built colours and materials can differ from the screen.',W/2,HH-6,8,{c:MUTE,a:'center'});T(`${i+1} of ${n}`,W-M,HH-6,8,{c:MUTE,a:'right'})}
 return D}
export async function oneElevation({STYLES,ROLES,F,palette,capture,wear,say,k}){
 const{D,T,sw}=book(),st=STYLES[k],p=palette(k);let n=0;const all=14;wear(k);
 const pic=async(v,light,cap,x,y,w,h)=>{const o=aim(AT[v],w/h);const px=w>200?1900:w>130?1300:1000;D.addImage(capture(px,Math.round(px*h/w),{...o,light}),'JPEG',x,y,w,h,undefined,'FAST');if(cap)T(cap,x,y+h+4.2,9,{c:MUTE});await say(`${st.n}, picture ${Math.min(++n,all)} of ${all}`,n/all)};
 const foot=i=>{T('Uma Residence, Bengaluru',M,HH-6,8,{c:MUTE});T(String(i),W-M,HH-6,8,{c:MUTE,a:'right'})};
 const four=async(t,i,L)=>{D.addPage();T(t,M,17,17,{b:1});T(st.n+', '+p.name,W-M,17,9,{c:MUTE,a:'right'});for(const[j,a]of L.entries())await pic(...a,M+(j%2)*140,23+(j>>1)*89,137,82);foot(i)};
 await pic('corner','eve','',0,0,W,158);T(st.n,M,176,28,{b:1});T(st.d,M,184,11,{c:MUTE});T('Uma Residence, Bengaluru',M,196,9.5,{c:MUTE});
 T(p.name,166,169,9.5,{b:1});p.cols.forEach((h,j)=>{const x=166+(j%2)*62,y=173+(j>>1)*14;sw(h,x,y,11,11);T(ROLES[j],x+13,y+4.5,9);T(h.toUpperCase(),x+13,y+9,9,{b:1})});
 await four('By day',2,[['front','day','Front, East road'],['corner','day','Corner of both roads'],['left','day','Left corner'],['top','day','From above']]);
 await four('Evening and night',3,[['low','eve','From the street, evening'],['front','eve','Front, evening'],['corner','night','Corner, night'],['front','night','Front, night']]);
 await four('All four sides',4,[['front','day','East, front'],['north','day','North'],['rear','day','West, rear'],['south','day','South']]);
 D.addPage();T('Materials and colours',M,17,17,{b:1});T(st.n+', '+p.name,W-M,17,9,{c:MUTE,a:'right'});
 await pic('rearc','day','Rear corner, day',M+166,23,111,74);
 let y=26;p.cols.forEach((h,j)=>{const x=M+(j%2)*80,Y=y+(j>>1)*24;sw(h,x,Y,20,19);T(ROLES[j],x+23,Y+5,10,{b:1});T(h.toUpperCase(),x+23,Y+10.5,10);T('RGB '+rgb(h).join(', '),x+23,Y+15.5,9,{c:MUTE})});
 y=108;const role=['main','second','accent','trim'],rows=st.parts||[['Main walls',F[st.main][4],'main'],['Second finish and porch walls',F[st.second][4],'second'],['Feature',F[st.accent][4],'accent'],['Bands and trim','Exterior emulsion','trim']];
 T('Part',M,y,9,{b:1,c:MUTE});T('Material',M+92,y,9,{b:1,c:MUTE});T('Colour',M+242,y,9,{b:1,c:MUTE});y+=2;D.setDrawColor(...INK);D.setLineWidth(.3);D.line(M,y,W-M,y);
 for(const[a,b,r]of rows){const h=p.cols[role.indexOf(r)];T(a,M,y+6.2,9.5,{w:88});T(b,M+92,y+6.2,9.5,{w:146});sw(h,M+242,y+2,8,6);T(h.toUpperCase(),M+252,y+6.2,9.5);y+=10.4;D.setDrawColor(205,201,194);D.setLineWidth(.2);D.line(M,y,W-M,y)}
 T('This shows the look, not the structure. Screen colours differ from paint, so test a patch first.',M,Math.min(y+8,198),9,{c:MUTE});foot(5);return D}
