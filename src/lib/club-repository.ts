import type {ClubData} from "@/data/club-types";
import "server-only";
import {database,supabaseConfigured} from "@/lib/supabase";
import {events as sampleEvents,runners as sampleRunners,results as sampleResults,type RunEvent,type Runner,type RunResult} from "@/data/mock";
import {eventDetails,type EventDetails} from "@/data/event-details";

type EventRow={id:string;slug:string;title:string;description:string;event_date:string;start_time:string;meeting_location:string;distance_meters:number;accessibility_information:string;registration_status:string;fee_npr:number|null;qr_image:string|null;route_map_image:string|null;bib_collection:string|null;inclusions:string[]};
type RunnerRow={id:string;name:string;slug:string;joined_at:string;division:"female"|"male"|null};
type ResultRow={id:string;runner_id:string;event_id:string;distance_meters:number;finish_time_seconds:number;result_date:string;publication_status:string};


export async function getClubData():Promise<ClubData>{
 if(!supabaseConfigured)return {events:sampleEvents,runners:sampleRunners,results:sampleResults,details:eventDetails,memberCount:sampleRunners.length,totalDistanceMeters:sampleResults.reduce((n,r)=>n+r.distanceMeters,0),sample:true};
 const [ev,ru,re,memberCount,totalDistanceMeters]=await Promise.all([
  database<EventRow[]>("run_events?select=*&published=eq.true&order=event_date.asc"),
  database<RunnerRow[]>("runners?select=id,name,slug,joined_at,division&public_profile=eq.true"),
  database<ResultRow[]>("run_results?select=*&publication_status=eq.published"),
  database<number>("rpc/club_member_count"),
  database<number>("rpc/club_distance_meters")
 ]);
 const runnerIds=new Set(ru.map(r=>r.id));
 return {
 events:ev.map(e=>({id:e.id,slug:e.slug,title:e.title,description:e.description,date:e.event_date,startTime:e.start_time,meetingLocation:e.meeting_location,distanceMeters:e.distance_meters,accessibilityInformation:e.accessibility_information,registrationStatus:e.registration_status})),
 runners:ru.map(r=>({id:r.id,name:r.name,slug:r.slug,joinedAt:r.joined_at,division:r.division})),
 results:re.filter(r=>runnerIds.has(r.runner_id)).map(r=>({id:r.id,runnerId:r.runner_id,eventId:r.event_id,distanceMeters:r.distance_meters,finishTimeSeconds:r.finish_time_seconds,resultDate:r.result_date,publicationStatus:r.publication_status})),
 details:Object.fromEntries(ev.map(e=>[e.slug,{feeNpr:e.fee_npr,qrImage:e.qr_image??undefined,routeMapImage:e.route_map_image??undefined,bibCollection:e.bib_collection,inclusions:e.inclusions??[]}])),memberCount,totalDistanceMeters,sample:false
 };
}




