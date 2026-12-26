// Reviewed migration: .zone → .click → .buzz → .rocks (confirmed 2026-12-26).
export const STREAM_LISTING_SOURCE='https://www.soccerstreams.rocks/';
const hosts=new Set(['www.soccerstreams.zone','www.soccerstreams.click','www.soccerstreams.buzz','www.soccerstreams.rocks']);
export function streamListingUrl(raw:string,base=STREAM_LISTING_SOURCE){
 try{const url=new URL(raw.replace(/&amp;/gi,'&'),base);return url.protocol==='https:'&&hosts.has(url.hostname)&&!url.username&&!url.password&&!url.port?url:null;}catch{return null;}
}
