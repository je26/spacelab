'use client';
import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';

const PLANETS=[
{name:'Mercury',color:0xb8a89a,r:0.38,dist:9,speed:1.6,gravity:0.38,diameter:4879,day:'59 Earth days',year:'88 Earth days',fact:'A year on Mercury is shorter than two of its days.'},
{name:'Venus',color:0xe8c47a,r:0.95,dist:13,speed:1.18,gravity:0.91,diameter:12104,day:'243 Earth days',year:'225 Earth days',fact:'Venus spins backwards, and its day is longer than its year.'},
{name:'Earth',color:0x4a90d9,r:1,dist:17,speed:1,gravity:1,diameter:12742,day:'24 hours',year:'365 days',fact:'Earth is the only known planet with liquid-water oceans and life.'},
{name:'Mars',color:0xd1603d,r:0.53,dist:21,speed:0.81,gravity:0.38,diameter:6779,day:'24.6 hours',year:'687 Earth days',fact:'Olympus Mons on Mars is the tallest volcano in the solar system.'},
{name:'Jupiter',color:0xd8b48a,r:3.2,dist:29,speed:0.44,gravity:2.53,diameter:139820,day:'10 hours',year:'12 Earth years',fact:'The Great Red Spot is a storm wider than Earth, raging for centuries.'},
{name:'Saturn',color:0xe6d3a3,r:2.7,dist:38,speed:0.32,gravity:1.07,diameter:116460,day:'10.7 hours',year:'29 Earth years',fact:'Saturn would float in water — it is the least dense planet.'},
{name:'Uranus',color:0x9fd8dd,r:1.7,dist:46,speed:0.23,gravity:0.89,diameter:50724,day:'17 hours',year:'84 Earth years',fact:'Uranus rolls around the Sun on its side, tilted 98 degrees.'},
{name:'Neptune',color:0x4a6fd4,r:1.65,dist:53,speed:0.18,gravity:1.14,diameter:49244,day:'16 hours',year:'165 Earth years',fact:'Neptune has the fastest winds in the solar system: 2,100 km/h.'}];

function SolarSystem(){
 const mount=useRef(null); const [sel,setSel]=useState(PLANETS[2]); const [speed,setSpeed]=useState(1); const speedRef=useRef(1);
 useEffect(()=>{speedRef.current=speed},[speed]);
 useEffect(()=>{
  const el=mount.current; const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(55,el.clientWidth/el.clientHeight,0.1,1000); cam.position.set(0,34,62); cam.lookAt(0,0,0);
  const ren=new THREE.WebGLRenderer({antialias:true,alpha:true}); ren.setSize(el.clientWidth,el.clientHeight); ren.setPixelRatio(Math.min(devicePixelRatio,2)); el.appendChild(ren.domElement);
  scene.add(new THREE.AmbientLight(0x8899bb,1.2)); const sunLight=new THREE.PointLight(0xffffff,2500,0,1.6); scene.add(sunLight);
  const sun=new THREE.Mesh(new THREE.SphereGeometry(4.2,48,48),new THREE.MeshBasicMaterial({color:0xffc94d})); scene.add(sun);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(5.4,32,32),new THREE.MeshBasicMaterial({color:0xff9a3d,transparent:true,opacity:0.18})); scene.add(glow);
  const starGeo=new THREE.BufferGeometry(); const pos=[]; for(let i=0;i<2500;i++){const r=160+Math.random()*220,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);pos.push(r*Math.sin(p)*Math.cos(t),r*Math.cos(p),r*Math.sin(p)*Math.sin(t));}
  starGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:0.7})));
  const bodies=PLANETS.map((p,i)=>{
   const orbit=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:128},(_,k)=>{const a=k/128*Math.PI*2;return new THREE.Vector3(Math.cos(a)*p.dist,0,Math.sin(a)*p.dist)})),new THREE.LineBasicMaterial({color:0x445577,transparent:true,opacity:0.55})); scene.add(orbit);
   const m=new THREE.Mesh(new THREE.SphereGeometry(p.r,40,40),new THREE.MeshStandardMaterial({color:p.color,roughness:0.85})); m.userData.planet=p; scene.add(m);
   if(p.name==='Saturn'){const ring=new THREE.Mesh(new THREE.RingGeometry(3.6,5.6,64),new THREE.MeshBasicMaterial({color:0xd9c49a,side:THREE.DoubleSide,transparent:true,opacity:0.75})); ring.rotation.x=Math.PI/2.4; m.add(ring);}
   return {m,p,a:Math.random()*Math.PI*2};
  });
  let drag=false,px=0,py=0,theta=0,phi=0.95,rad=70;
  const down=e=>{drag=true;px=e.clientX;py=e.clientY}; const up=()=>drag=false;
  const move=e=>{if(!drag)return;theta-=(e.clientX-px)*0.005;phi=Math.max(0.15,Math.min(1.5,phi-(e.clientY-py)*0.005));px=e.clientX;py=e.clientY};
  const wheel=e=>{rad=Math.max(24,Math.min(140,rad+e.deltaY*0.05))};
  el.addEventListener('pointerdown',down); addEventListener('pointerup',up); el.addEventListener('pointermove',move); el.addEventListener('wheel',wheel,{passive:true});
  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
  el.addEventListener('click',e=>{const r=el.getBoundingClientRect();mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mouse,cam);const hit=ray.intersectObjects(bodies.map(b=>b.m))[0];if(hit)setSel(hit.object.userData.planet)});
  let raf,t=0; const tick=()=>{raf=requestAnimationFrame(tick);t+=0.008*speedRef.current;
   bodies.forEach(b=>{const a=b.a+t*b.p.speed;b.m.position.set(Math.cos(a)*b.p.dist,0,Math.sin(a)*b.p.dist);b.m.rotation.y+=0.01});
   sun.rotation.y+=0.002; cam.position.set(rad*Math.sin(phi)*Math.sin(theta),rad*Math.cos(phi),rad*Math.sin(phi)*Math.cos(theta)); cam.lookAt(0,0,0); ren.render(scene,cam)};
  tick();
  const rs=()=>{cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();ren.setSize(el.clientWidth,el.clientHeight)}; addEventListener('resize',rs);
  return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs);el.removeChild(ren.domElement);ren.dispose()};
 },[]);
 return <div>
  <div ref={mount} className="h-[520px] w-full cursor-grab rounded-3xl overflow-hidden glass touch-none"/>
  <div className="mt-4 flex flex-wrap items-center gap-3">
   <label className="text-sm text-slate-300">Simulation speed</label>
   <input type="range" min="0" max="5" step="0.1" value={speed} onChange={e=>setSpeed(+e.target.value)} className="accent-amber-400"/>
   <span className="text-sm text-amber-300">{speed.toFixed(1)}×</span>
   <span className="text-sm text-slate-400">Drag to orbit · Scroll to zoom · Click a planet</span>
  </div>
  <div className="mt-4 glass rounded-2xl p-5">
   <h3 className="text-2xl font-bold">{sel.name}</h3>
   <p className="text-slate-300 mt-1">{sel.fact}</p>
   <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-sm">
    <div>Diameter<br/><b>{sel.diameter.toLocaleString()} km</b></div><div>Day<br/><b>{sel.day}</b></div>
    <div>Year<br/><b>{sel.year}</b></div><div>Gravity<br/><b>{sel.gravity}× Earth</b></div>
   </div>
  </div>
 </div>;
}

function JupiterMoon(){
 const ref=useRef(null); const [on,setOn]=useState(true);
 useEffect(()=>{const c=ref.current,x=c.getContext('2d');let raf,t=0;
  const draw=()=>{raf=requestAnimationFrame(draw);t+=0.004;const W=c.width,H=c.height;
   const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#050a1e');g.addColorStop(1,'#16224a');x.fillStyle=g;x.fillRect(0,0,W,H);
   for(let i=0;i<160;i++){x.fillStyle='rgba(255,255,255,'+(0.3+((i*37)%70)/100)+')';x.fillRect((i*173)%W,(i*97)%(H*0.7),1.6,1.6)}
   const cx=W*0.68,cy=H*0.34;
   if(on){const R=120;const jg=x.createRadialGradient(cx-40,cy-40,10,cx,cy,R);jg.addColorStop(0,'#f2d8ae');jg.addColorStop(1,'#a97c50');x.fillStyle=jg;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
    x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
    ['#c89b6a','#e8cf9f','#b3814f','#eed9ae','#c49a68'].forEach((col,i)=>{x.fillStyle=col;x.globalAlpha=0.55;x.fillRect(cx-R,cy-R+30+i*42,W,20)});
    x.globalAlpha=1;x.fillStyle='#c2543a';x.beginPath();x.ellipse(cx+38,cy+44,34,17,0,0,7);x.fill();x.restore();}
   else{x.fillStyle='#dfe3ea';x.beginPath();x.arc(cx,cy,34,0,7);x.fill();x.fillStyle='rgba(150,158,175,.7)';
    [[-10,-6,7],[12,10,5],[4,-16,4]].forEach(([dx,dy,r])=>{x.beginPath();x.arc(cx+dx,cy+dy,r,0,7);x.fill()});}
   x.fillStyle='#0a1226';x.beginPath();x.moveTo(0,H);x.lineTo(0,H*0.82);x.quadraticCurveTo(W*0.3,H*0.72,W*0.55,H*0.84);x.quadraticCurveTo(W*0.8,H*0.94,W,H*0.86);x.lineTo(W,H);x.fill();
   x.fillStyle='#ffd98a';for(let i=0;i<40;i++)x.fillRect((i*61)%W,H*0.88+((i*29)%40),2.4,2.4);
  };draw();return ()=>cancelAnimationFrame(raf)},[on]);
 return <div>
  <canvas ref={ref} width={960} height={480} className="w-full rounded-3xl glass"/>
  <div className="mt-4 flex gap-3">
   <button onClick={()=>setOn(false)} className={`px-4 py-2 rounded-full ${!on?'bg-amber-400 text-black':'glass'}`}>Our Moon</button>
   <button onClick={()=>setOn(true)} className={`px-4 py-2 rounded-full ${on?'bg-amber-400 text-black':'glass'}`}>Jupiter instead</button>
  </div>
  <p className="text-slate-300 mt-3">{on?'If Jupiter sat where the Moon is, it would fill a huge part of the night sky — about 40 times wider than the full Moon. Its gravity would raise extreme tides and destabilise Earth\u2019s orbit.':'The Moon is 384,400 km away and appears about half a degree wide in our sky.'}</p>
 </div>;
}

export default function Page(){
 const [kg,setKg]=useState(70);
 return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,#16224a_0%,#02040a_55%)]">
  <nav className="max-w-6xl mx-auto flex items-center justify-between px-5 py-5">
   <div className="text-2xl font-black tracking-tight">Space<span className="text-amber-400">Lab</span></div>
   <div className="hidden md:flex gap-6 text-sm text-slate-300">
    <a href="#solar">Solar System</a><a href="#compare">Compare</a><a href="#weight">Weight</a><a href="#jupiter">Jupiter Moon</a><a href="#facts">Facts</a>
   </div>
  </nav>
  <header className="max-w-6xl mx-auto px-5 pt-10 pb-8 text-center">
   <p className="text-amber-300 tracking-[0.3em] text-xs font-bold">FREE INTERACTIVE ASTRONOMY</p>
   <h1 className="text-5xl md:text-7xl font-black leading-tight mt-4">Explore the Solar System<br/>in your browser</h1>
   <p className="text-slate-300 text-lg max-w-2xl mx-auto mt-5">Fly through a real-time 3D solar system, compare planet sizes, check your weight on other worlds, and see Jupiter hanging over your city. No sign-up. No downloads.</p>
   <a href="#solar" className="inline-block mt-7 bg-amber-400 text-black font-bold px-7 py-3 rounded-full">Start exploring</a>
  </header>

  <section id="solar" className="max-w-6xl mx-auto px-5 py-10">
   <h2 className="text-3xl md:text-4xl font-black mb-2">3D Solar System & Orbit Simulator</h2>
   <p className="text-slate-400 mb-5">Eight planets orbiting in real time. Sizes and distances are compressed so everything fits on screen.</p>
   <SolarSystem/>
  </section>

  <section id="compare" className="max-w-6xl mx-auto px-5 py-10">
   <h2 className="text-3xl md:text-4xl font-black mb-5">Planet Size Comparison</h2>
   <div className="glass rounded-3xl p-6 space-y-3">
    {[...PLANETS].sort((a,b)=>b.diameter-a.diameter).map(p=>(
     <div key={p.name} className="flex items-center gap-3 text-sm">
      <span className="w-20 shrink-0">{p.name}</span>
      <div className="h-5 rounded-full" style={{width:Math.max(1.2,p.diameter/1398)+'%',background:'#'+p.color.toString(16).padStart(6,'0')}}/>
      <span className="text-slate-400">{p.diameter.toLocaleString()} km</span>
     </div>))}
    <p className="text-slate-400 text-sm pt-2">Jupiter is about 11 times wider than Earth — over 1,300 Earths could fit inside it.</p>
   </div>
  </section>

  <section id="weight" className="max-w-6xl mx-auto px-5 py-10">
   <h2 className="text-3xl md:text-4xl font-black mb-5">Your Weight on Other Planets</h2>
   <div className="glass rounded-3xl p-6">
    <label className="text-slate-300">Your weight on Earth: <b className="text-amber-300">{kg} kg</b></label>
    <input type="range" min="20" max="150" value={kg} onChange={e=>setKg(+e.target.value)} className="w-full accent-amber-400 mt-3"/>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
     {PLANETS.map(p=><div key={p.name} className="rounded-2xl bg-white/5 p-4">
      <div className="text-slate-400 text-sm">{p.name}</div>
      <div className="text-2xl font-black">{(kg*p.gravity).toFixed(1)} kg</div>
      <div className="text-xs text-slate-500">gravity {p.gravity}× Earth</div></div>)}
    </div>
   </div>
  </section>

  <section id="jupiter" className="max-w-6xl mx-auto px-5 py-10">
   <h2 className="text-3xl md:text-4xl font-black mb-5">What If Jupiter Replaced the Moon?</h2>
   <JupiterMoon/>
  </section>

  <section id="facts" className="max-w-6xl mx-auto px-5 py-10">
   <h2 className="text-3xl md:text-4xl font-black mb-5">Planet Facts</h2>
   <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
    {PLANETS.map(p=><div key={p.name} className="glass rounded-3xl p-5">
     <div className="w-10 h-10 rounded-full mb-3" style={{background:'#'+p.color.toString(16).padStart(6,'0')}}/>
     <h3 className="font-bold text-lg">{p.name}</h3><p className="text-slate-300 text-sm mt-1">{p.fact}</p>
     <p className="text-slate-500 text-xs mt-3">Year: {p.year} · Day: {p.day}</p></div>)}
   </div>
  </section>

  <footer className="max-w-6xl mx-auto px-5 py-10 text-center text-slate-500 text-sm">
   SpaceLab — free astronomy education for everyone. Planet data: NASA planetary fact sheets. Built with Three.js, Next.js and Tailwind CSS. Everything runs locally in your browser.
  </footer>
 </main>;
}
