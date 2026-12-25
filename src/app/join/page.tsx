"use client";
import {useState} from "react";
import {Page} from "@/components/page";import {DoneModal} from "@/components/done-modal";
export default function Join(){
 const [sent,setSent]=useState(false);const [modal,setModal]=useState(false);const [error,setError]=useState(false);
 return <Page title="BECOME A MEMBER"><p className="lead">Tell us a little about yourself.</p><div className="join-layout"><div><h2>Join Mokchya</h2><p>All running experiences are welcome. You can also contribute as a volunteer.</p></div>
 <form onSubmit={async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget));setError(false);try{const res=await fetch("/api/membership",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!res.ok)throw new Error();setSent(true);setModal(true)}catch{setError(true)}}}>
 <label>Full name<input required name="name" autoComplete="name"/></label>
 <label>Phone number<input required type="tel" name="phone" autoComplete="tel"/></label>
 <label>Email address<input required type="email" name="email" autoComplete="email"/></label>
 <label>Alternate phone number (optional)<input type="tel" name="alternatePhone"/></label>
 <label>Age<input required type="number" min="1" max="120" name="age"/></label>
 <label>Address<input required name="address" autoComplete="street-address"/></label>
 <label>Running experience<select required name="experience" defaultValue=""><option value="" disabled>Select experience</option><option>New to running</option><option>Recreational runner</option><option>Regular runner</option><option>Competitive runner</option></select></label>
 <label>Volunteering roles (optional)<select name="volunteering" defaultValue=""><option value="">No preference</option><option>Event support</option><option>Route guidance</option><option>Photography</option><option>Community outreach</option><option>Other</option></select></label>
 <button className="cta">Request membership →</button><p className="quiet" aria-live="polite">{sent?"Membership request received.":error?"Unable to send request. Please try again.":""}</p>
 </form></div><DoneModal open={modal} title="Membership request received" message="Your request has been sent to the Mokchya team." onClose={()=>setModal(false)}/></Page>
}


