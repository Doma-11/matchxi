import {build} from 'esbuild';import {test} from 'node:test';import assert from 'node:assert/strict';
const c=await build({entryPoints:['app/stream-embed.ts'],bundle:true,platform:'node',format:'esm',write:false});const {publishedStreamPlayer,allowsStreamEmbedding,fetchStreamPage,streamPlayerSandbox}=await import('data:text/javascript;base64,'+Buffer.from(c.outputFiles[0].text).toString('base64'));
const app='https://matchxi.netlify.app';
test('follows only the reviewed listing domain migration; provider redirects remain same-host',async()=>{
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async()=>++calls===1?new Response(null,{status:301,headers:{Location:'https://www.soccerstreams.click/hd-1'}}):new Response('listing');
  assert.equal((await fetchStreamPage('https://www.soccerstreams.zone/hd-1')).status,200);assert.equal(calls,2);
  globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/hd-1'}});
  await assert.rejects(fetchStreamPage('https://www.soccerstreams.click/hd-1'),/Unexpected stream redirect/);
  globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://www.soccerstreams.click/hd-1'}});
  await assert.rejects(fetchStreamPage('https://dlive.sx/stream/player.php'),/Unexpected stream redirect/);
 }finally{globalThis.fetch=original;}
});
test('cached .click listings can follow the observed .buzz migration without accepting other hosts',async()=>{
 const original=globalThis.fetch,calls=[];
 try{
  globalThis.fetch=async url=>{calls.push(String(url));return calls.length===1?new Response(null,{status:301,headers:{Location:'https://www.soccerstreams.buzz/watch/hd-1.htm'}}):new Response('<iframe src="https://embedcenter.st/embed/ch1.php"></iframe>');};
  const response=await fetchStreamPage('https://www.soccerstreams.click/watch/hd-1.htm');
  assert.equal(publishedStreamPlayer(await response.text()),'https://embedcenter.st/embed/ch1.php');
  assert.deepEqual(calls,['https://www.soccerstreams.click/watch/hd-1.htm','https://www.soccerstreams.buzz/watch/hd-1.htm']);
  globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://www.soccerstreams.buzz.evil.example/watch/hd-1.htm'}});
  await assert.rejects(fetchStreamPage('https://www.soccerstreams.click/watch/hd-1.htm'),/Unexpected stream redirect/);
 }finally{globalThis.fetch=original;}
});
test('cached listings follow the reviewed Boxing Day migration and retain the channel path',async()=>{
 const original=globalThis.fetch,calls=[];
 try{
  globalThis.fetch=async url=>{
   const current=String(url);calls.push(current);
   if(current.includes('soccerstreams.click'))return new Response(null,{status:301,headers:{Location:current.replace('soccerstreams.click','soccerstreams.buzz')}});
   if(current.includes('soccerstreams.buzz'))return new Response(null,{status:301,headers:{Location:current.replace('soccerstreams.buzz','soccerstreams.rocks')}});
   return new Response('<iframe src="https://streamec.st/embed/ch3.php"></iframe>');
  };
  const response=await fetchStreamPage('https://www.soccerstreams.click/watch/stream-3.htm');
  assert.equal(publishedStreamPlayer(await response.text()),'https://streamec.st/embed/ch3.php');
  assert.deepEqual(calls,['https://www.soccerstreams.click/watch/stream-3.htm','https://www.soccerstreams.buzz/watch/stream-3.htm','https://www.soccerstreams.rocks/watch/stream-3.htm']);
  globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://www.soccerstreams.rocks.evil.example/watch/stream-3.htm'}});
  await assert.rejects(fetchStreamPage('https://www.soccerstreams.buzz/watch/stream-3.htm'),/Unexpected stream redirect/);
 }finally{globalThis.fetch=original;}
});
test('uses only published HTTPS players on the supported provider',()=>{assert.equal(publishedStreamPlayer('<iframe src="https://w6.sportsonliine.click/channels/hd/hd1.php"></iframe>'),'https://w6.sportsonliine.click/channels/hd/hd1.php');for(const src of ['http://w6.sportsonliine.click/x','https://evil.example/x','javascript:alert(1)'])assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),null);});
test('recognizes the December listing players with exact host and path checks',()=>{
 for(const src of ['https://sporrtsonline.top/channels/hd/hd2.php','https://streamec.st/embed/ch4.php']){
  assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),src);
 }
 for(const src of ['https://sporrtsonline.top.evil.example/channels/hd/hd2.php','https://sporrtsonline.top/ads','https://sporrtsonline.top/channels/hd/../../ads.php','https://streamec.st.evil.example/embed/ch4.php','https://streamec.st/embed/ads.php','http://streamec.st/embed/ch4.php','https://user:pass@streamec.st/embed/ch4.php'])assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),null);
});
test('does not bypass X-Frame-Options or CSP ancestor restrictions',()=>{assert.equal(allowsStreamEmbedding(new Headers(),app),true);for(const x of ['DENY','SAMEORIGIN'])assert.equal(allowsStreamEmbedding(new Headers({'X-Frame-Options':x}),app),false);for(const csp of ["frame-ancestors 'none'","frame-ancestors 'self'","frame-ancestors https://another.example"])assert.equal(allowsStreamEmbedding(new Headers({'Content-Security-Policy':csp}),app),false);assert.equal(allowsStreamEmbedding(new Headers({'Content-Security-Policy':`frame-ancestors ${app}`}),app),true);});

test('follows canonical slash redirects but rejects a different host',async()=>{const original=globalThis.fetch;let calls=[];globalThis.fetch=async url=>{calls.push(String(url));return calls.length===1?new Response(null,{status:301,headers:{Location:'/hd-1/'}}):new Response('player');};try{const response=await fetchStreamPage('https://www.soccerstreams.zone/hd-1');assert.equal(response.status,200);assert.deepEqual(calls,['https://www.soccerstreams.zone/hd-1','https://www.soccerstreams.zone/hd-1/']);globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/player'}});await assert.rejects(()=>fetchStreamPage('https://www.soccerstreams.zone/hd-1'));}finally{globalThis.fetch=original;}});

test('recognizes current Arsenal/Inter published hosts and skips an unrelated first frame',()=>{
 for(const src of ['https://ww1.sportsonnline.click/channels/hd/hd7.php','https://ww1.sportsonnline.click/channels/hd/hd5.php','https://dlive.sx/stream/stream-31.php'])assert.equal(publishedStreamPlayer(`<iframe src="https://ads.example/frame"></iframe><iframe src="${src}"></iframe>`),src);
 assert.equal(publishedStreamPlayer('<iframe data-src="https://dlive.sx/stream/stream-31.php"></iframe>'),'https://dlive.sx/stream/stream-31.php');
 for(const src of ['https://dlive.sx.evil.example/stream/1','https://user:password@dlive.sx/stream/1','https://dlive.sx:9443/stream/1','http://ww1.sportsonnline.click/x','https://sportsonnline.click.evil.example/x'])assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),null);
});

test('recognizes the replacement player hosts published in current live listings',()=>{
 for(const src of ['https://sportsoonline.click/channels/hd/hd1.php','https://sportsoonline.click/channels/pt/eleven1.php','https://sportsoonline.click/channels/bra/br2.php','https://embedcenter.st/embed/ch1.php']){
  assert.equal(publishedStreamPlayer(`<iframe src="https://ads.example/frame"></iframe><iframe src="${src}"></iframe>`),src);
 }
 for(const src of ['https://sportsoonline.click.evil.example/channels/hd/hd1.php','https://evil.sportsoonline.click/channels/hd/hd1.php','https://embedcenter.st.evil.example/embed/ch1.php','https://embedcenter.st/advertising','https://sportsoonline.click/ads','http://sportsoonline.click/channels/hd/hd1.php']){
  assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),null);
 }
});

 test('recognizes every remaining current listing provider without broadening to arbitrary domains or paths',()=>{
 for(const src of ['https://thedaddy.li/stream/stream-38.php','https://thedaddy.li/stream/stream-49.php','https://vcdn-4728.website/shopping2/?channel_id=sky_sport_main_event_uk','https://vcdn-4728.website/shopping2/?channel_id=tntsports1'])assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),src);
 for(const src of ['https://thedaddy.li.evil.example/stream/stream-38.php','https://thedaddy.li/ads','https://thedaddy.li/stream/stream-x.php','https://vcdn-4728.website.evil.example/shopping2/?channel_id=tntsports1','https://vcdn-4728.website/shopping2/?channel_id=unknown','https://vcdn-4728.website/ads?channel_id=tntsports1','http://thedaddy.li/stream/stream-38.php','https://user:secret@thedaddy.li/stream/stream-38.php'])assert.equal(publishedStreamPlayer(`<iframe src="${src}"></iframe>`),null);
});

test('sandbox compatibility includes the observed embedcenter wrapper but excludes other providers and invalid paths',()=>{
 for(const src of ['https://sportsoonline.click/channels/hd/hd1.php','https://embedcenter.st/embed/ch1.php','https://streamec.st/embed/ch6.php'])assert.equal(streamPlayerSandbox(src),undefined);
 for(const src of ['https://sportsoonline.click/ads','https://sportsoonline.click.evil.example/channels/hd/hd1.php','https://embedcenter.st.evil.example/embed/ch1.php','http://embedcenter.st/embed/ch1.php','https://thedaddy.li/stream/stream-38.php','https://dlive.sx/stream/stream-31.php','https://vcdn-4728.website/shopping2/?channel_id=tntsports1','https://sporrtsonline.top/channels/hd/hd2.php','https://streamec.st/embed/ads.php','https://streamec.st.evil.example/embed/ch6.php','http://streamec.st/embed/ch6.php','https://user:pass@streamec.st/embed/ch6.php','https://streamec.st:8443/embed/ch6.php'])assert.equal(streamPlayerSandbox(src),'allow-scripts allow-same-origin allow-forms allow-presentation');
});
