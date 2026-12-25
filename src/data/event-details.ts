export type EventDetails = {
 feeNpr: number | null;
 qrImage?: string;
 routeMapImage?: string;
 bibCollection: string | null;
 inclusions: string[];
};
export const eventDetails: Record<string,EventDetails> = {
 "sunday-easy-together": {feeNpr:null,bibCollection:null,inclusions:["Finisher medal","Race bib"]},
 "city-before-sunrise": {feeNpr:null,bibCollection:null,inclusions:["Race bib"]}
};
