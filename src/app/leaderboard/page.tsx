import type {Metadata} from "next"; export const metadata:Metadata={title:"Running Leaderboard",description:"Explore Mokchya event rankings and all-time running records, including female and male divisions.",alternates:{canonical:"/leaderboard"}};
export const dynamic="force-dynamic";
import Board from "@/components/leaderboard";
import {getClubData} from "@/lib/club-repository";
export default async function Leaderboard({searchParams}:{searchParams:Promise<{event?:string}>}){
 const {event}=await searchParams;
 return <Board data={await getClubData()} initialEvent={event}/>;
}

