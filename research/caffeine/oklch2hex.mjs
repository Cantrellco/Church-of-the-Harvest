const vars = {
 background:[0.178,0,0], foreground:[0.949,0,0], card:[0.213,0,0], popover:[0.213,0,0],
 primary:[0.925,0.052,66.173], 'primary-foreground':[0.203,0.024,200.196],
 secondary:[0.316,0.019,63.699], muted:[0.252,0,0], 'muted-foreground':[0.77,0,0],
 accent:[0.285,0,0], border:[0.235,0.012,91.747], input:[0.402,0,0],
 destructive:[0.627,0.194,33.339], 'chart-4':[0.348,0.022,67],
 sidebar:[0.21,0.006,285.885], 'sidebar-primary':[0.488,0.217,264.376],
};
function oklch2rgb([L,C,H]){const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);
 const l_=L+0.3963377774*a+0.2158037573*b,m_=L-0.1055613458*a-0.0638541728*b,s_=L-0.0894841775*a-1.2914855480*b;
 const l=l_**3,m=m_**3,s=s_**3;
 let r=4.0767416621*l-3.3077115913*m+0.2309699292*s,g=-1.2684380046*l+2.6097574011*m-0.3413193965*s,bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s;
 const f=x=>{x=Math.max(0,Math.min(1,x));return x<=0.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-0.055};
 return [f(r),f(g),f(bb)].map(v=>Math.round(v*255));}
const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
for(const [k,v] of Object.entries(vars)) console.log(k.padEnd(20), hex(oklch2rgb(v)), 'rgb('+oklch2rgb(v).join(',')+')');
