'use strict';
const assert=require('node:assert/strict'),M=require('./model');let checks=0;
function near(a,b,t=1e-10){checks++;assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}, tol ${t}`)}
function ok(a){checks++;assert.ok(a)}
const p=M.defaults(),d={a:.65e-6,n:3},L=p.distance/1000,vf=M.fallSpeed(d,p),vr=M.velocity(d,p,'lift'),tf=L/vf,tr=L/vr,Vb=M.balanceVoltage(d,p);
near(vf,M.weight(d.a,p)/M.drag(d.a,p),1e-15);
near(M.velocity(d,{...p,voltage:Vb},'lift'),0,1e-15);
ok(M.velocity(d,p,'reverse')< -vf);
near(M.radiusFromFall(vf,p),d.a,1e-15);
near(M.radiusFromFall(M.fallSpeed(d,{...p,slip:false}),{...p,fitSlip:false}),d.a,1e-15);
near(M.inference(tf,tr,p).q/M.E,d.n,1e-10);
near(M.inference(tf,null,{...p,voltage:Vb},'balance').q/M.E,d.n,1e-10);
ok(M.correction(d.a,p)>1);near(M.correction(d.a,{...p,slip:false}),1);
ok(M.reynolds(d.a,vr,p)<.1);
ok(M.inference(0,tr,p)===null);ok(M.createTrial('rise',d,{...p,voltage:0})===null);
const noNoise={...p,brownian:false,timerSigma:0},rnd=M.rng(42);let times=[];
for(const kind of ['fall','rise']){let t=M.createTrial(kind,d,noNoise);while(!t.done&&!t.failed)M.advanceTrial(t,noNoise,.01,rnd);ok(t.done);near(t.t,kind==='fall'?tf:tr,1e-9);times.push(t.t)}
const q=M.inference(...times,noNoise).q;near(q/M.E,3,1e-9);
let r1=M.rng(42),r2=M.rng(42);for(let i=0;i<30;i++)near(r1(),r2());
let r=M.rng(9),s=0,ss=0,N=10000,D=M.diffusion(d.a,p),dt=.01;
for(let i=0;i<N;i++){let x=M.stepMotion(0,0,D,dt,r);s+=x;ss+=x*x;ok(Number.isFinite(x))}
const variance=ss/N-(s/N)**2;near(variance/(2*D*dt),1,.05);
let vals=[1,2,3,5,7].map((n,i)=>({drop:i,q:n*M.E})),c=M.quantization(vals,.8,2.4);
near(c[0].e/M.E,1,1e-10);ok(c.some(a=>Math.abs(a.e/M.E-.5)<1e-8));ok(c[0].uniqueN===5);
near(M.massFrom(M.E,1.75882000838e11)/M.MASS,1,1e-8);
const u=M.uncertainty(tf,tr,p,1,1);ok(Number.isFinite(u)&&u>0);ok(M.uncertainty(tf,tr,p,10,10)<u);
const rand=M.rng(5);let count=0,maxErr=0;
for(let i=0;i<2500;i++){
 let q={...p,voltage:50+650*rand(),temp:280+35*rand(),pressure:75+35*rand(),gap:3+5*rand(),distance:.25+.75*rand(),oil:820+130*rand(),slip:i%2===0,fitSlip:i%2===0};
 let d=M.drop(rand,i),vf=M.fallSpeed(d,q),vr=M.velocity(d,q,'lift'),f=q.distance/1000/vf;
 near(M.radiusFromFall(vf,q)/d.a,1,1e-12);let vb=M.balanceVoltage(d,q);near(M.velocity(d,{...q,voltage:vb},'lift'),0,1e-14);
 if(vr>0){const res=M.inference(f,q.distance/1000/vr,q);let e=Math.abs(res.q/(M.E*d.n)-1);maxErr=Math.max(maxErr,e);ok(e<1e-11);count++}
}
console.log(`${checks} assertions passed. Default fall ${tf.toFixed(6)} s, rise ${tr.toFixed(6)} s, balance ${Vb.toFixed(6)} V; analytic charge ${(M.inference(tf,tr,p).q/1e-19).toFixed(9)}e-19 C. ${count} valid randomized rise cases, max relative inversion error ${maxErr.toExponential(3)}. Brownian variance ratio ${(variance/(2*D*dt)).toFixed(4)}.`);
