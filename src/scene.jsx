import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
// Real WebGL sculpture, no downloaded 3D model or CDN required.
export default function Sculpture(){
 const host=useRef(null); const [available,setAvailable]=useState(false);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;el.appendChild(renderer.domElement);setAvailable(true);
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(38,1,.1,80);camera.position.set(0,0,10.4);
  const root=new THREE.Group();scene.add(root);
  const orange=new THREE.MeshPhysicalMaterial({color:0xff6135,metalness:.38,roughness:.23,clearcoat:1,clearcoatRoughness:.18});
  const shape=new THREE.Shape();
  // Eight rounded bevelled arms integrated into a single solid silhouette.
  const points=[];for(let i=0;i<32;i++){const a=i*Math.PI/16;const r=i%4===0?2.12:i%4===1||i%4===3?1.94:.79;points.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r));}
  shape.moveTo(points[0].x,points[0].y);points.slice(1).forEach(p=>shape.lineTo(p.x,p.y));shape.closePath();
  const geom=new THREE.ExtrudeGeometry(shape,{depth:.43,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.12,bevelThickness:.15,curveSegments:20});geom.center();
  const sculpture=new THREE.Mesh(geom,orange);root.add(sculpture);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(2.65,.027,12,140),new THREE.MeshStandardMaterial({color:0xe8dfcd,metalness:.5,roughness:.37}));inner.rotation.set(1.05,.25,.15);root.add(inner);
  const outer=new THREE.Mesh(new THREE.TorusGeometry(2.8,.012,8,140),new THREE.MeshBasicMaterial({color:0xff8a61,transparent:true,opacity:.62}));outer.rotation.set(.4,1.1,.1);root.add(outer);
  const bead=new THREE.Mesh(new THREE.SphereGeometry(.095,24,16),orange);root.add(bead);
  scene.add(new THREE.HemisphereLight(0xfff0dd,0x58413c,2.15));
  const key=new THREE.DirectionalLight(0xffefe1,4.1);key.position.set(-4,5,7);scene.add(key);
  const rim=new THREE.DirectionalLight(0xff784d,2.5);rim.position.set(5,-1,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xa3c0dd,1.2);fill.position.set(3,3,5);scene.add(fill);
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1?12:10.4;camera.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
  let mx=0,my=0;const move=e=>{const r=el.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*.65;my=((e.clientY-r.top)/r.height-.5)*.65;};const reset=()=>{mx=0;my=0;};el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset);
  let frame=0,visible=true;const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});observer.observe(el);let start=performance.now();
  const animate=now=>{frame=requestAnimationFrame(animate);if(!visible||document.hidden)return;const t=reduced?0:(now-start)/1000;root.rotation.y+=(Math.sin(t*.55)*.42+mx-root.rotation.y)*.045;root.rotation.x+=(Math.cos(t*.7)*.22-my-root.rotation.x)*.045;sculpture.rotation.z=t*.15-.15;inner.rotation.z=t*.19;outer.rotation.x=.4+t*.12;bead.position.set(2.7*Math.cos(t*.7),1.15*Math.sin(t*.7),1.9*Math.sin(t*.7));root.position.y=Math.sin(t*.9)*.1;renderer.render(scene,camera);};frame=requestAnimationFrame(animate);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();observer.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div className={'sculpture'+(available?' has-webgl':'')} ref={host} aria-hidden="true"><div className="fallback-sculpture">✳</div></div>;
}
