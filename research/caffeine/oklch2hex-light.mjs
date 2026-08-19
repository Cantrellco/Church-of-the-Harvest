const vars = { 'light primary':[0.434,0.039,41.994], 'light secondary-fg':[0.35,0.069,40.829], 'light secondary':[0.92,0.065,74.369], 'light bg':[0.982,0,0], 'light fg':[0.244,0,0], 'light muted-fg':[0.503,0,0], 'dark chart-4':[0.348,0.022,67], 'dark secondary':[0.316,0.019,63.699], 'lit guess .95':[0.95,0.04,66], 'lit guess .965':[0.965,0.03,66]};
function oklch2rgb([L,C,H]){const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);
 const l_=L+0.3963377774*a+0.2158037573*b,m_=L-0.1055613458*a-0.0638541728*b,s_=L-0.0894841775*a-1.2914855480*b;
 const l=l_**3,m=m_**3,s=s_**3;
 let r=4.0767416621*l-3.3077115913*m+0.2309699292*s,g=-1.2684380046*l+2.6097574011*m-0.3413193965*s,bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s;
 const f=x=>{x=Math.max(0,Math.min(1,x));return x<=0.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-0.055};
 return [f(r),f(g),f(bb)].map(v=>Math.round(v*255));}
const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
for(const [k,v] of Object.entries(vars)) console.log(k.padEnd(22), hex(oklch2rgb(v)), oklch2rgb(v).join(','));
// contrast
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const cr=(a,b)=>{const [x,y]=[lum(a),lum(b)];return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
const mix=(fg,bg,a)=>fg.map((v,i)=>Math.round(v*a+bg[i]*(1-a)));
const BG=[17,17,17], FG=[238,238,238], CREAM=[255,224,194], INK=[17,17,17];
console.log('\nfg on bg', cr(FG,BG));
console.log('cream(accent) on bg', cr(CREAM,BG));
console.log('fg .82 on bg', cr(mix(FG,BG,.82),BG));
console.log('fg .62 on bg', cr(mix(FG,BG,.62),BG), '(floor must be >=4.5)');
console.log('fg .40 on bg', cr(mix(FG,BG,.40),BG));
console.log('muted #B4B4B4 on bg', cr([180,180,180],BG));
console.log('ink on cream', cr(INK,CREAM));
console.log('secondary #393028 on cream', cr([57,48,40],CREAM));
console.log('light primary on cream', cr(oklch2rgb([0.434,0.039,41.994]),CREAM));
console.log('light secondary-fg on cream', cr(oklch2rgb([0.35,0.069,40.829]),CREAM));
console.log('light muted-fg on cream', cr(oklch2rgb([0.503,0,0]),CREAM));
console.log('cream on #191919', cr(CREAM,[25,25,25]), 'fg on #191919', cr(FG,[25,25,25]));
console.log('ink on fg(#EEE) btn', cr(INK,FG));
