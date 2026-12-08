// Reviewed migration: .zone → .click → .buzz (confirmed 2026-12-08).
export const STREAM_LISTING_SOURCE='https://www.soccerstreams.buzz/';
const hosts=new Set(['www.soccerstreams.zone','www.soccerstreams.click','www.soccerstreams.buzz']);
export function streamListingUrl(raw:string,base=STREAM_LISTING_SOURCE){
 try{const url=new URL(raw.replace(/&amp;/gi,'&'),base);return url.protocol==='https:'&&hosts.has(url.hostname)&&!url.username&&!url.password&&!url.port?url:null;}catch{return null;}
}
