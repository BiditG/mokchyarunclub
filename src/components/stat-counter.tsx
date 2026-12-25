"use client";
import {useEffect,useRef,useState} from "react";

export function StatCounter({value,suffix="",label}:{value:number;suffix?:string;label:string}){
 const ref=useRef<HTMLDivElement>(null);
 const [shown,setShown]=useState(value);
 useEffect(()=>{
  const element=ref.current;
  if(!element||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let frame=0;
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   observer.disconnect();
   const start=performance.now();
   const step=(now:number)=>{
    const progress=Math.min((now-start)/1000,1);
    setShown(Math.round(value*(1-Math.pow(1-progress,3))));
    if(progress<1)frame=requestAnimationFrame(step);
   };
   frame=requestAnimationFrame(step);
  },{threshold:0.25});
  observer.observe(element);
  return()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[value]);
 return <div className="stat" ref={ref}><strong aria-hidden="true">{shown.toLocaleString("en-US")}{suffix}</strong><span>{label}</span><span className="sr-only">{value.toLocaleString("en-US")}{suffix}</span></div>;
}
