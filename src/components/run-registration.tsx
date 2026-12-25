"use client";
import {useState} from "react";import {DoneModal} from "@/components/done-modal";
import type {EventDetails} from "@/data/event-details";
export function RunRegistration({open,eventId,details}:{open:boolean;eventId:string;details:EventDetails}){
 const [message,setMessage]=useState("Could not submit. Please try again.");
 const [modal,setModal]=useState(false);const [receipt,setReceipt]=useState("");
 const [status,setStatus]=useState<"idle"|"sending"|"done"|"error">("idle");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget));
  setStatus("sending");
  try {
   const res=await fetch("/api/registrations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,eventId})});
   if(!res.ok){const error=await res.json();setMessage(error.error||"Could not submit. Please try again.");throw new Error("Registration failed")}
   const result=await res.json();setReceipt(result.id);
   setStatus("done");setModal(true);
  }catch{setStatus("error")}
 }
 if(!open)return <p>Registration is closed.</p>;
 if(details.feeNpr===null || !details.qrImage)return <div className="run-register"><h2>Registration</h2><p>Registration opens when the payment details are available.</p></div>;
 return <form className="run-register" onSubmit={submit}>
 <h2>Register for this run</h2>
 {status==="done"?<p role="status">Registration received. Payment is awaiting verification. Reference: {receipt}</p>:<>
 <label>Full name<input required maxLength={120} autoComplete="name" name="name"/></label>
 <label>Phone number<input required type="tel" maxLength={30} autoComplete="tel" name="phone"/></label>
 <label>Running experience<select required name="experience" defaultValue=""><option value="" disabled>Select experience</option><option>Beginner</option><option>Recreational</option><option>Experienced</option></select></label>
 <label>Any injuries or concerns? (optional)<textarea name="injuries" maxLength={500} rows={3}/></label>
 <p>Participate at your own risk. Mokchya is not responsible for injuries sustained during the event, to the extent permitted by law.</p>
 <p><strong>Registration fees are non-refundable.</strong></p>
 <div><strong>Payment · NPR {details.feeNpr.toLocaleString()}</strong><img className="payment-qr" src={details.qrImage} alt="Scan to pay the event fee"/></div>
 <label>Payment reference<input required name="paymentReference" maxLength={100}/></label>
 <label className="consent"><input required type="checkbox" name="consent"/> I understand the participation risks and no refund policy.</label>
 <button disabled={status==="sending"} className="cta">{status==="sending"?"Submitting…":"Submit registration"}</button>
 {status==="error"&&<p role="alert">{message}</p>}</>}
 <DoneModal open={modal} title="Registration received" message={`Payment is awaiting verification. Reference: ${receipt}`} onClose={()=>setModal(false)}/></form>
}



