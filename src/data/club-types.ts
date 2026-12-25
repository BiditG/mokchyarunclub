import type {RunEvent,Runner,RunResult} from "./mock";
import type {EventDetails} from "./event-details";
export type ClubData={events:RunEvent[];runners:Runner[];results:RunResult[];details:Record<string,EventDetails>;memberCount:number;totalDistanceMeters:number;sample:boolean};


