"use client";
import {useEffect,useId,useRef} from "react";

export function DoneModal({open,title="Done",message,onClose}:{open:boolean;title?:string;message:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const id=useId();
 useEffect(()=>{
  const dialog=ref.current;
  if(!dialog)return;
  if(open&&!dialog.open)dialog.showModal();
  if(!open&&dialog.open)dialog.close();
 },[open]);
 return <dialog ref={ref} className="done-modal" aria-labelledby={id} onClose={onClose}>
 <div className="done-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 12 4 4L19 6"/></svg></div>
 <h2 id={id}>{title}</h2><p>{message}</p>
 <button type="button" className="cta" onClick={()=>ref.current?.close()}>Done</button>
 </dialog>;
}
