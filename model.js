/* Millikan oil-drop lab, SI units internally, upward positive. */
(function(root){
'use strict';
const E=1.602176634e-19, MASS=9.1093837139e-31, KB=1.380649e-23, G=9.80665, BSLIP=8.2e-3;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const defaults=()=>({voltage:450,gap:5,distance:.5,temp:293.15,pressure:101.325,oil:886,slip:true,fitSlip:true,brownian:true,timerSigma:.08,timerStep:.01,voltageSigma:.5,gapSigma:.015,distanceSigma:.005,rate:5,seed:42});
function rng(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function normal(random){return Math.sqrt(-2*Math.log(Math.max(random(),Number.MIN_VALUE)))*Math.cos(2*Math.PI*random())}
const eta=T=>1.716e-5*(T/273.15)**1.5*(273.15+111)/(T+111);
const rhoAir=p=>p.pressure*1000/(287.05*p.temp);
const deltaRho=p=>p.oil-rhoAir(p);
const slipLength=(p,use=p.slip)=>use?BSLIP/(p.pressure*1000):0;
const correction=(a,p,use=p.slip)=>1+slipLength(p,use)/a;
const drag=(a,p,use=p.slip)=>6*Math.PI*eta(p.temp)*a/correction(a,p,use);
const weight=(a,p)=>4/3*Math.PI*a**3*deltaRho(p)*G;
const diffusion=(a,p,use=p.slip)=>p.brownian?KB*p.temp/drag(a,p,use):0;
const voltageSigned=(p,polarity)=>polarity==='lift'?-p.voltage:polarity==='reverse'?p.voltage:0;
const velocity=(drop,p,polarity)=>(-drop.n*E*voltageSigned(p,polarity)/(p.gap/1000)-weight(drop.a,p))/drag(drop.a,p);
const fallSpeed=(drop,p)=>-velocity(drop,p,'off');
const balanceVoltage=(drop,p)=>weight(drop.a,p)*(p.gap/1000)/(drop.n*E);
const reynolds=(a,v,p)=>rhoAir(p)*2*a*Math.abs(v)/eta(p.temp);
function radiusFromFall(v,p,use=p.fitSlip){
 if(!(v>0))return NaN;
 const l=slipLength(p,use),f=9*eta(p.temp)*v/(2*deltaRho(p)*G);
 return 2*f/(Math.sqrt(l*l+4*f)+l);
}
function inference(tf,tr,p,method='timing'){
 const L=p.distance/1000,d=p.gap/1000,V=p.voltage;
 if(!(tf>0&&V>0&&L>0&&d>0&&deltaRho(p)>0))return null;
 const vf=L/tf,a=radiusFromFall(vf,p,p.fitSlip),z=drag(a,p,p.fitSlip);
 let vr=method==='balance'?0:L/tr;
 if(!Number.isFinite(vr)||vr<0||(method!=='balance'&&!(tr>0)))return null;
 const q=method==='balance'?weight(a,p)*d/V:z*d*(vf+vr)/V;
 return {a,vf,vr,q,z};
}
function timingStd(a,v,p,n=1){
 const D=diffusion(a,p,p.fitSlip),L=p.distance/1000;
 return Math.sqrt((2*D*L/(v**3)+p.timerSigma**2+p.timerStep**2/12)/Math.max(1,n));
}
function uncertainty(tf,tr,p,nf,nr,method='timing'){
 const base=inference(tf,tr,p,method);if(!base)return NaN;
 const args=[tf,tr,p.voltage,p.gap,p.distance];
 const s=[timingStd(base.a,base.vf,p,nf),method==='balance'?0:timingStd(base.a,base.vr,p,nr),p.voltageSigma,p.gapSigma,p.distanceSigma];
 function f(v){return inference(v[0],v[1],{...p,voltage:v[2],gap:v[3],distance:v[4]},method)?.q}
 let variance=0;
 args.forEach((x,i)=>{if(!s[i])return;let h=Math.max(Math.abs(x)*1e-5,1e-8),a=[...args],b=[...args];a[i]+=h;b[i]-=h;let d=(f(a)-f(b))/(2*h);variance+=(d*s[i])**2});
 return Math.sqrt(variance);
}
function drop(random,id){return {id,a:(.4+.50*random())*1e-6,n:1+Math.floor(8*random())}}
function stats(xs){if(!xs.length)return {n:0,mean:NaN,sd:NaN,sem:NaN};const mean=xs.reduce((a,b)=>a+b,0)/xs.length,sd=xs.length>1?Math.sqrt(xs.reduce((s,x)=>s+(x-mean)**2,0)/(xs.length-1)):NaN;return {n:xs.length,mean,sd,sem:sd/Math.sqrt(xs.length)}}
function stepMotion(y,v,D,dt,random){return y+v*dt+Math.sqrt(2*D*dt)*(D>0?normal(random):0)}
function measuredTime(t,p,random){return Math.max(p.timerStep,Math.round((t+(p.timerSigma?normal(random)*p.timerSigma:0))/p.timerStep)*p.timerStep)}
function createTrial(kind,drop,p){
 const pol=kind==='fall'?'off':'lift',v=velocity(drop,p,pol),dir=kind==='fall'?-1:1,L=p.distance/1000;
 if(dir*v<=0)return null;
 return {kind,pol,v,dir,D:diffusion(drop.a,p),start:-dir*L/2,target:dir*L/2,y:-dir*L/2,x:0,t:0,done:false,failed:false};
}
function advanceTrial(tr,p,dt,random){
 if(tr.done||tr.failed)return tr;
 const old=tr.y,dy=stepMotion(old,tr.v,tr.D,dt,random);tr.x=stepMotion(tr.x,0,tr.D,dt,random);
 // linear interpolation of endpoint crossing within the integration step
 if(tr.dir*(dy-tr.target)>=0){const fraction=clamp((tr.target-old)/(dy-old),0,1);tr.t+=dt*fraction;tr.y=tr.target;tr.done=true}
 else{tr.t+=dt;tr.y=dy;if(tr.t>180||Math.abs(tr.y)>p.gap/2000)tr.failed=true}
 return tr;
}
// Fits candidate spacing without a CODATA seed, using latest estimate per drop.
function quantization(records,min=0.8,max=2.4){
 if(!(min>0&&max>min))return [];
 const uniq=[...new Map(records.map(r=>[r.drop,r])).values()].filter(r=>r.q>0&&Number.isFinite(r.q));
 if(uniq.length<2)return [];
 const q=uniq.map(r=>r.q/1e-19);let candidates=[];
 function evaluate(a){
   let n=q.map(x=>Math.max(1,Math.round(x/a)));
   if(n.some(v=>v>16))return null;
   let z=a;
   for(let k=0;k<4;k++){z=q.reduce((s,x,i)=>s+x*n[i],0)/n.reduce((s,x)=>s+x*x,0);n=q.map(x=>Math.max(1,Math.round(x/z)));if(n.some(v=>v>16))return null}
   if(z<min||z>max)return null;
   // Equal weight per unique droplet: fractional residual in units of candidate quantum.
   const rms=Math.sqrt(q.reduce((s,x,i)=>s+(x-z*n[i])**2,0)/q.length)/z;
   return {e:z*1e-19,rms,n,ids:uniq.map(r=>r.drop),uniqueN:new Set(n).size};
 }
 for(let a=min;a<=max+.00001;a+=.0025){let c=evaluate(a);if(c&&!candidates.some(x=>Math.abs(x.e-c.e)<.012e-19))candidates.push(c)}
 candidates.sort((a,b)=>Math.abs(a.rms-b.rms)<1e-12?b.e-a.e:a.rms-b.rms);return candidates.slice(0,5)
}
const massFrom=(e,k)=>e>0&&k>0?e/k:NaN;
const api={E,MASS,KB,G,BSLIP,defaults,rng,normal,eta,rhoAir,deltaRho,slipLength,correction,drag,weight,diffusion,voltageSigned,velocity,fallSpeed,balanceVoltage,reynolds,radiusFromFall,inference,timingStd,uncertainty,drop,stats,stepMotion,measuredTime,createTrial,advanceTrial,quantization,massFrom,clamp};
if(typeof module==='object')module.exports=api;else root.Millikan=api
})(typeof globalThis==='undefined'?this:globalThis);
