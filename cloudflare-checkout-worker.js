const API_VERSION = "2026-12-16";
const FRESH={25:8500,36:11500,50:14500,75:16500,100:30000,125:36000,150:41500,200:56000};
const FOAM={25:5500,36:8000,50:10000,75:15000,100:19500};
const FLOWERS={"Stargazer Lilies":2500,"White Lilies":2500,"Baby’s Breath":1000,"Greenery":800};
const FINISHING={"Teddy Bears":1000,"Character Plushies":1800,"Butterflies":500,"Gold Crown":500,"Silver Crown":500,"Diamond Pins":1000,"Pearl Pins":1000,"Gold Happy Birthday Topper":1000,"White Satin Bow with Diamond Centerpiece":0};
const EXTRAS={"Pearl Mesh":1000,"Balloon Bundle":2500,"Foil Heart Balloons":1000};
const WRAPS={"Pointed Wrap":0,"Pointed wrap":0,"Ruffle Wrap":1000,"Custom Two-Tone Wrap":1500};
const FRESH_COLORS=["Red","Pink","Hot Pink","White","Lavender","Yellow","Royal Blue","Blush","Ivory","Peach","Burgundy"];
const FOAM_COLORS=["White","Pink","Hot Pink","Red","Burgundy","Orange","Peach","Yellow","Mint Green","Lavender","Purple","Black","Royal Blue","Ivory"];
function normalizedRoseType(o){const value=String(o.roseType??o.type??"").trim().toLowerCase(),type=value.endsWith(" roses")?value.slice(0,-6):value;return type==="fresh"||type==="foam"?type:"";}
function isFoamOrder(entry){const p=String(entry.productId||""),o=entry.options||{};if(p==="custom-foam-rose-bouquet")return true;if(p==="custom-fresh-rose-bouquet")return false;if(["custom-rose-bouquet","design-your-own-character-bouquet","heart-shaped-rose-bouquet","signature-scarlet","signature-blush","signature-love"].includes(p))return normalizedRoseType(o)==="foam";return false;}
function pricedCustom(itemData){
 const p=itemData?.productId, o=itemData?.options||{};
 const wrapPrices={"Pointed Wrap":0,"Ruffle Wrap":1000,"Custom Two-Tone Wrap":1500};
 const simpleWrap=()=>{if(!Object.prototype.hasOwnProperty.call(wrapPrices,o.wrap))throw new Error("Invalid wrapping selection.");return wrapPrices[o.wrap];};
 const simpleLine=(name,cents,note)=>({line:item(name,cents,note),cents});
 if(["signature-scarlet","signature-blush","signature-love","signature-newspaper"].includes(p)){
  const key=p.replace("signature-","");
  const map={scarlet:{fresh:{25:8500,36:11500,50:14500,75:16500,100:30000,125:36000,150:41500,200:56000},foam:{25:5500,36:8000,50:10000,75:15000,100:19500}},blush:{fresh:{25:8500,36:11500,50:14500,75:16500,100:30000,125:36000,150:41500,200:56000},foam:{25:5500,36:8000,50:10000,75:15000,100:19500}},love:{fresh:{25:8500,36:11500,50:14500,75:16500,100:30000,125:36000,150:41500,200:56000},foam:{25:5500,36:8000,50:10000,75:15000,100:19500}}};
  let cents=12000,label="The Newspaper Bouquet";
  if(key!=="newspaper"){
   const type=o.roseType,qty=Number(o.quantity);
   if(!map[key]||!map[key][type]||!map[key][type][qty])throw new Error("Invalid signature bouquet selection.");
   cents=map[key][type][qty];label=key==="scarlet"?"The Scarlet Romance":key==="blush"?"Blush & Ivory":"The Love Affair";
   if(key==="blush"&&!String(o.personalizedRibbon||"").trim())throw new Error("Add the personalized ribbon wording.");
  }else if(Number(o.quantity||25)!==25){throw new Error("The Newspaper Bouquet includes 25 roses.");}
  const note=[key==="newspaper"?"25 roses · custom newspaper wrap":String(o.roseType)+" roses · "+o.quantity+" roses",String(o.personalizedRibbon||o.newspaperHeadline||"").slice(0,100)].join(" | ");
  return simpleLine(label,cents,note);
 }
 if(p==="hello-kitty-bouquet"){
  const cents=8500+simpleWrap();
  if(typeof o.roseColor!=="string"||!["Red","Pink","Hot Pink","Blush Pink","White","Lavender","Yellow","Royal Blue","Ivory","Peach","Burgundy"].includes(o.roseColor))throw new Error("Invalid rose color.");
  return simpleLine("Hello Kitty Fresh Rose Bouquet",cents,"Fresh roses · "+o.roseColor+" · Hello Kitty face topper included · "+o.wrap);
 }
 if(p==="initial-bouquet"||p==="reflection-edit"){
  const count=Number(o.roseCount),prices=p==="initial-bouquet"?{25:9000,36:12500,50:16000,75:24500,100:31500}:{36:8500,50:12500,75:17500};
  if(!prices[count])throw new Error("Invalid rose count.");
  const color=String(o.roseColor||"");
  if(!["Red","Pink","Hot Pink","Blush Pink","White","Lavender","Yellow","Royal Blue","Ivory","Peach","Burgundy"].includes(color))throw new Error("Invalid rose color.");
  const cents=prices[count]+simpleWrap();
  const detail=p==="initial-bouquet"?"Initial: "+String(o.initial||"").slice(0,1):"Mirror wording: "+String(o.mirrorWording||"").slice(0,60);
  return simpleLine(p==="initial-bouquet"?"The Initial Bouquet":"The Reflection Edit",cents,count+" fresh roses · "+color+" · "+o.wrap+" · "+detail);
 }
 if(p==="design-your-own-character-bouquet"||p==="heart-shaped-rose-bouquet"){
  const character=p==="design-your-own-character-bouquet",type=o.roseType,qty=Number(character?o.roseQuantity:o.roseQuantity);
  const freshPrices=character?{25:9500,36:13000,50:16000,75:18000,100:31500,125:37500,150:43000,200:57500}:{25:9500,36:13000,50:15500,75:18000};
  const foamPrices=character?{25:9500,36:9500,50:11500,75:16500,100:21000}:{25:7000,36:9500,50:11500,75:16500};
  const base=(type==="fresh"?freshPrices:type==="foam"?foamPrices:null)?.[qty];
  if(!base)throw new Error("Invalid rose type or quantity.");
  const allowed=type==="fresh"?["Red","Pink","Hot Pink","White","Lavender","Yellow","Royal Blue","Blush","Ivory","Peach","Burgundy"]:["White","Pink","Hot Pink","Red","Burgundy","Orange","Peach","Yellow","Mint Green","Lavender","Purple","Black","Royal Blue","Ivory"];
  const colors=list(character?o.roseColors:o.colors,allowed,"rose colors",3);
  if(!colors.length)throw new Error("Choose at least one rose color.");
  if(!Object.prototype.hasOwnProperty.call(wrapPrices,o.wrap))throw new Error("Invalid wrapping selection.");
  const flowerNames=list(o.flowers||[],Object.keys(FLOWERS),"flowers",10);
  const finishAllowed=character?{"Additional Character Plushie":1800,"Teddy Bear":1000,"Butterflies":500,"Gold Crown":500,"Silver Crown":500,"Diamond Pins":1000,"Pearl Pins":1000,"Gold Happy Birthday Topper":1000}:FINISHING;
  const finishingNames=list(o.finishing||[],Object.keys(finishAllowed),"finishing touches",12);
  const extraNames=list(o.extras||[],Object.keys(EXTRAS),"extras",8);
  const ribbon=String(o.ribbonText||"").trim().slice(0,45);
  if(character&&(!String(o.theme||"").trim()||!String(o.inspiration||"").trim()))throw new Error("Add the character/theme and inspiration details.");
  const colorFee=Math.max(0,colors.length-(character?2:1))*1000;
  const cents=base+wrapPrices[o.wrap]+colorFee+flowerNames.reduce((s,n)=>s+FLOWERS[n],0)+finishingNames.reduce((s,n)=>s+finishAllowed[n],0)+extraNames.reduce((s,n)=>s+EXTRAS[n],0)+(ribbon?1000:0);
  const note=[type+" roses · "+qty+" roses","Colors: "+colors.join(" + "),"Wrap: "+o.wrap,"Flowers: "+flowerNames.join(", "),"Finishing: "+finishingNames.join(", "),"Extras: "+extraNames.join(", "),character?"Theme: "+String(o.theme).slice(0,70):"Heart cage included",ribbon?"Ribbon: "+ribbon:""].join(" | ").slice(0,500);
  return simpleLine(character?"Design Your Own Character Bouquet":"Heart-Shaped "+(type==="fresh"?"Fresh":"Foam")+" Rose Bouquet",cents,note);
 }
 if(p==="custom-rose-bouquet"){
  const type=normalizedRoseType(o),qty=Number(o.roseQuantity??o.quantity),base=(type==="fresh"?FRESH:type==="foam"?FOAM:null)?.[qty];
  if(!base)throw new Error("Invalid rose type or quantity.");
  const allowed=type==="fresh"?FRESH_COLORS:FOAM_COLORS;
  const colors=list(o.colors,allowed,"rose colors",3);
  if(!colors.length)throw new Error("Choose at least one rose color.");
  const wrapPrices={"Pointed Wrap":0,"Ruffle Wrap":1000,"Custom Two-Tone Wrap":1500};
  if(!Object.prototype.hasOwnProperty.call(wrapPrices,o.wrap))throw new Error("Invalid wrapping selection.");
  const flowers=list(o.flowers||[],Object.keys(FLOWERS),"flowers",10),finishing=list(o.finishing||[],Object.keys(FINISHING),"finishing touches",12),extras=list(o.extras||[],Object.keys(EXTRAS),"extras",8);
  const ribbon=String(o.ribbonText||"").trim().slice(0,45);
  const includedBlush=o.design==="blush";
  const colorFee=Math.max(0,colors.length-(includedBlush?2:1))*1000;
  const wrapFee=includedBlush&&o.wrap==="Ruffle Wrap"?0:wrapPrices[o.wrap];
  const flowerFee=flowers.reduce((s,n)=>s+(o.design==="scarlet"&&n==="Baby’s Breath"?0:FLOWERS[n]),0);
  const ribbonFee=ribbon?(includedBlush?0:1000):0;
  const cents=base+colorFee+wrapFee+flowerFee+finishing.reduce((s,n)=>s+FINISHING[n],0)+extras.reduce((s,n)=>s+EXTRAS[n],0)+ribbonFee;
  const note=[type+" roses · "+qty+" roses","Colors: "+colors.join(" + "),"Wrap: "+o.wrap+" · "+String(o.wrapColor||"").slice(0,30),"Flowers: "+flowers.join(", "),"Finishing: "+finishing.join(", "),"Extras: "+extras.join(", "),ribbon?"Ribbon: "+ribbon:""].join(" | ").slice(0,500);
  return simpleLine("Custom "+(type==="fresh"?"Fresh":"Foam")+" Rose Bouquet · "+qty+" roses",cents,note);
 }
 const fresh=p==="custom-fresh-rose-bouquet", foam=p==="custom-foam-rose-bouquet";
 if(!fresh&&!foam)throw new Error("This bouquet is not yet enabled for secure checkout.");
 const prices=fresh?FRESH:FOAM, qty=Number(o.roseQuantity);
 if(!Number.isInteger(qty)||!prices[qty])throw new Error("Invalid rose quantity.");
 const allowed=fresh?["Red","Pink","Hot Pink","Blush Pink","White","Black","Purple","Lavender","Blue","Royal Blue","Yellow","Orange","Mint Green"]:["Black","Blue","Blush Pink","Hot Pink","Lavender","Mint Green","Orange","Purple","Red","Royal Blue","White","Yellow"];
 const colors=list(o.roseColors,allowed,"rose colors",2);
 if(!colors.length)throw new Error("Choose at least one rose color.");
 if(!["Round","Heart"].includes(o.shape))throw new Error("Invalid bouquet shape.");
 if(!["Regular triangle","Ruffle","No wrap","Pearl border / mesh","Picture wrapping paper"].includes(o.wrap))throw new Error("Invalid wrapping selection.");
 const addonsAllowed=fresh?{"Baby’s Breath Letters":1000,"Baby’s Breath Word":4000,"Baby’s Breath Symbols":1500,"Character picture topper":800,"Fresh lilies":2000,"Custom ribbon with wording":1000}:{"Baby’s Breath Letters":1000,"Baby’s Breath Word":4000,"Baby’s Breath Symbols":1500,"Character picture topper":800,"Custom ribbon with wording":1000};
 const plushPrices={"Bunny":700,"Bear":700,"Hello Kitty":1200,"Spider-Man":1200,"Stitch":1200,"Winnie the Pooh":1200,"Bunny plushie":700,"Bear plushie":700,"Hello Kitty plushie":1200,"Spider-Man plushie":1200,"Stitch plushie":1200,"Winnie the Pooh plushie":1200};
 const decalsAllowed=["Gold butterflies","Silver butterflies","Pink butterflies","Pearl pins","Diamond pins"];
 if(!Array.isArray(o.addons)||o.addons.length>10)throw new Error("Invalid finishing selections.");
 let addonCents=0;const addonNames=[];
 for(const a of o.addons){
  if(!a||!Object.prototype.hasOwnProperty.call(addonsAllowed,a.name))throw new Error("Invalid finishing touch.");
  const n=Number(a.quantity??1),max=a.name==="Baby’s Breath Word"?10:20;
  if(!Number.isInteger(n)||n<1||n>max)throw new Error("Invalid finishing quantity.");
  addonCents+=addonsAllowed[a.name]*(["Baby’s Breath Letters","Baby’s Breath Word","Character picture topper"].includes(a.name)?n:1);
  addonNames.push(a.name+(n>1?" × "+n:""));
 }
 const plush=list(o.plushies||[],Object.keys(plushPrices),"plushies",10);
 const decals=list(o.decals||[],decalsAllowed,"decals",10);
 const wrapCents=o.wrap==="Pearl border / mesh"?1500:o.wrap==="Picture wrapping paper"?3500:0;
 const shapeCents=o.shape==="Heart"?1500:0;
 const shadeCents=colors.length===2?4000:0;
 const cents=prices[qty]+addonCents+plush.reduce((s,n)=>s+plushPrices[n],0)+decals.length*500+wrapCents+shapeCents+shadeCents;
 const note=[fresh?"Fresh roses":"Foam roses",qty+" roses", "Colors: "+colors.join(" + "),"Shape: "+o.shape,"Wrap: "+o.wrap,"Add-ons: "+(addonNames.join(", ")||"None"),"Plushies: "+(plush.join(", ")||"None"),"Decals: "+(decals.join(", ")||"None"),"Ribbon: "+String(o.ribbonText||"").slice(0,45),"Personalization: "+String(o.personalization||o.specialNotes||"").slice(0,180)].join(" | ").slice(0,500);
 return {line:item((fresh?"Custom Fresh":"Custom Foam")+" Rose Bouquet · "+qty+" roses",cents,note),cents};
}
function easternDateTimeMs(dateString,timeString){
 const [year,month,day]=String(dateString).split("-").map(Number);
 const match=/^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(String(timeString));
 if(!year||!month||!day||!match)throw new Error("Choose a valid requested date and appointment time.");
 let hour=Number(match[1])%12;if(match[3]==="PM")hour+=12;
 const wallClock=Date.UTC(year,month-1,day,hour,Number(match[2]));
 const zoneName=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",timeZoneName:"shortOffset"}).formatToParts(new Date(wallClock)).find(part=>part.type==="timeZoneName")?.value||"GMT-5";
 const offsetMatch=/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/.exec(zoneName);
 if(!offsetMatch)throw new Error("Unable to validate the requested Eastern Time appointment.");
 const offsetMinutes=(offsetMatch[1]==="-"?-1:1)*(Number(offsetMatch[2])*60+Number(offsetMatch[3]||0));
 return wallClock-offsetMinutes*60000;
}
function reply(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json","access-control-allow-origin":"*","access-control-allow-methods":"POST, GET, OPTIONS","access-control-allow-headers":"Content-Type"}});}
function list(value,allowed,label,max=30){if(!Array.isArray(value)||value.length>max||value.some(x=>typeof x!=="string"||!allowed.includes(x))||new Set(value).size!==value.length)throw new Error("Invalid "+label+" selection.");return value;}
function item(name,cents,note){return {name,quantity:"1",base_price_money:{amount:cents,currency:"USD"},...(note?{note}:{})};}
export default {async fetch(request,env){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, GET, OPTIONS","access-control-allow-headers":"Content-Type"}});
 const path=new URL(request.url).pathname;
 if(request.method==="GET"&&path==="/health")return reply({service:"The Pretty Arrangements Square checkout",status:"ready"});
 if(request.method==="GET"){
  const filePath=path==="/"?"/index.html":path;
  if(!filePath.split("/").includes("..")){
   const previewUrl="https://raw.githubusercontent.com/theprettyarrangement-hub/theprettyarrangement/shared-shopping-bag"+filePath;
   const asset=await fetch(previewUrl);
   if(asset.ok){
    const ext=filePath.split(".").pop().toLowerCase();
    const types={html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"application/javascript; charset=utf-8",json:"application/json; charset=utf-8",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",ico:"image/x-icon",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf"};
    const headers=new Headers(asset.headers);
    headers.set("content-type",types[ext]||"application/octet-stream");
    headers.set("cache-control","no-store");
    return new Response(asset.body,{status:200,headers});
   }
  }
 }
 if(request.method==="POST"&&path==="/approve-rush"){
  try{
   if(!env.RUSH_APPROVAL_SECRET)throw new Error("Rush approval is not configured yet.");
   const d=await request.json(),secret=String(d.secret||""),orderId=String(d.orderId||"").trim();
   if(secret!==env.RUSH_APPROVAL_SECRET)return reply({error:"Access denied."},401);
   if(!/^[A-Za-z0-9_-]{8,192}$/.test(orderId))throw new Error("Enter a valid Square order ID.");
   if(!env.SQUARE_ACCESS_TOKEN||!env.SQUARE_LOCATION_ID)throw new Error("Square credentials are not configured.");
   const base=env.SQUARE_ENVIRONMENT==="live"?"https://connect.squareup.com":"https://connect.squareupsandbox.com";
   const headers={"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Square-Version":API_VERSION,"Content-Type":"application/json"};
   const orderRes=await fetch(base+"/v2/orders/"+encodeURIComponent(orderId),{headers});
   const orderData=await orderRes.json(),order=orderData.order;
   if(!orderRes.ok||!order)throw new Error("The original order could not be found.");
   if(order.location_id!==env.SQUARE_LOCATION_ID)throw new Error("Order location did not match.");
   const note=String(order.note||"");
   if(!note.includes("RUSH REQUEST PENDING APPROVAL"))throw new Error("This order does not contain a pending rush request.");
   if(note.includes("RUSH REQUEST DECLINED"))throw new Error("This rush request has already been declined.");
   const tender=Array.isArray(order.tenders)?order.tenders.find(t=>t.payment_id):null;
   if(!tender?.payment_id)throw new Error("The original bouquet order has not been paid.");
   const paymentRes=await fetch(base+"/v2/payments/"+encodeURIComponent(tender.payment_id),{headers});
   const paymentData=await paymentRes.json();
   if(!paymentRes.ok||paymentData.payment?.status!=="COMPLETED"||paymentData.payment?.order_id!==orderId)throw new Error("The original bouquet payment is not complete.");
   if(note.includes("RUSH REQUEST APPROVED")){
    const match=note.match(/RUSH FEE LINK: (https?:[^ ]+)/);
    if(match)return reply({approved:true,checkoutUrl:match[1],message:"This rush request was already approved."});
    throw new Error("This rush request was already approved. Check the Square order notes for its fee link.");
   }
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("pretty-arrangements-rush-"+orderId));
   const idempotencyKey=Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,40);
   const linkRes=await fetch(base+"/v2/online-checkout/payment-links",{method:"POST",headers,body:JSON.stringify({idempotency_key:idempotencyKey,order:{location_id:env.SQUARE_LOCATION_ID,line_items:[item("Approved rush order fee · "+orderId.slice(0,12),5000,"$50 rush fee for approved same-day or next-day order "+orderId)],note:"Rush fee only · Original bouquet order: "+orderId},checkout_options:{redirect_url:env.SQUARE_REDIRECT_URL||(env.SQUARE_ENVIRONMENT==="live"?"https://theprettyarrangement-hub.github.io/theprettyarrangement/thank-you.html":new URL("/sandbox-thank-you",request.url).toString())}})});
   const linkData=await linkRes.json();
   if(!linkRes.ok||!linkData.payment_link?.url)throw new Error(linkData.errors?.map(e=>e.detail||e.code).join("; ")||"Square could not create the rush-fee checkout.");
   const newNote=(note.replace("RUSH REQUEST PENDING APPROVAL","RUSH REQUEST APPROVED")+" · RUSH FEE LINK: "+linkData.payment_link.url).slice(0,500);
   const updateRes=await fetch(base+"/v2/orders/"+encodeURIComponent(orderId),{method:"PUT",headers,body:JSON.stringify({order:{location_id:env.SQUARE_LOCATION_ID,id:orderId,version:order.version,note:newNote}})});
   const updateData=await updateRes.json();
   if(!updateRes.ok)return reply({error:"The $50 payment link was created, but Square could not save the approval note. Keep this payment link and review the Square order.",checkoutUrl:linkData.payment_link.url},502);
   return reply({approved:true,checkoutUrl:linkData.payment_link.url,message:"Rush request approved. Send the customer this separate $50 payment link."});
  }catch(e){return reply({error:e.message||"Unable to approve rush request."},400);}
 }
 if(request.method==="POST"&&path==="/decline-rush"){
  try{
   if(!env.RUSH_APPROVAL_SECRET)throw new Error("Rush approval is not configured yet.");
   const d=await request.json(),secret=String(d.secret||""),orderId=String(d.orderId||"").trim();
   if(secret!==env.RUSH_APPROVAL_SECRET)return reply({error:"Access denied."},401);
   if(!/^[A-Za-z0-9_-]{8,192}$/.test(orderId))throw new Error("Enter a valid Square order ID.");
   const base=env.SQUARE_ENVIRONMENT==="live"?"https://connect.squareup.com":"https://connect.squareupsandbox.com";
   const headers={"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Square-Version":API_VERSION,"Content-Type":"application/json"};
   const orderRes=await fetch(base+"/v2/orders/"+encodeURIComponent(orderId),{headers});
   const orderData=await orderRes.json(),order=orderData.order;
   if(!orderRes.ok||!order)throw new Error("The original order could not be found.");
   if(order.location_id!==env.SQUARE_LOCATION_ID)throw new Error("Order location did not match.");
   const note=String(order.note||"");
   if(!note.includes("RUSH REQUEST PENDING APPROVAL"))throw new Error("This order does not contain a pending rush request.");
   const updateRes=await fetch(base+"/v2/orders/"+encodeURIComponent(orderId),{method:"PUT",headers,body:JSON.stringify({order:{location_id:env.SQUARE_LOCATION_ID,id:orderId,version:order.version,note:note.replace("RUSH REQUEST PENDING APPROVAL","RUSH REQUEST DECLINED").slice(0,500)}})});
   const updateData=await updateRes.json();
   if(!updateRes.ok)throw new Error(updateData.errors?.map(e=>e.detail||e.code).join("; ")||"Square could not update the order.");
   return reply({declined:true,message:"Rush request declined. No rush fee was created."});
  }catch(e){return reply({error:e.message||"Unable to decline rush request."},400);}
 }
 if(request.method==="GET"&&path==="/sandbox-thank-you"){
  const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order confirmation | The Pretty Arrangements</title><body style="font-family:Georgia,serif;background:#f8f5f0;color:#30242a;padding:40px 20px;text-align:center"><main style="max-width:560px;margin:10vh auto;background:#fffdfb;padding:36px;border:1px solid #e8dadd"><p style="font:10px Arial;letter-spacing:2px;color:#a47785">THE PRETTY ARRANGEMENTS</p><h1 style="font-weight:400">Thank you for your order</h1><p id="status" style="font:14px/1.7 Arial">Verifying your payment securely…</p><p id="order" style="font:11px Arial;color:#76676d"></p></main><script>const id=new URLSearchParams(location.search).get("orderId");const status=document.getElementById("status");if(!id){status.textContent="We couldn't find the order reference. Please contact us before trying another payment."}else{document.getElementById("order").textContent="Order reference: "+id;fetch("/verify-order?orderId="+encodeURIComponent(id)).then(r=>r.json()).then(d=>{if(d.paid)localStorage.removeItem("tpa_cart_v1");status.textContent=d.paid?"Payment confirmed. Your sandbox order was successfully paid.":"Payment is not yet verified. Please do not submit another payment.";}).catch(()=>{status.textContent="Payment verification is temporarily unavailable. Please do not submit another payment."})}</script></body></html>`;
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 }
 if(request.method==="GET"&&path==="/verify-order"){
  try{
   if(!env.SQUARE_ACCESS_TOKEN||!env.SQUARE_LOCATION_ID)throw new Error("Square credentials are not configured.");
   const orderId=new URL(request.url).searchParams.get("orderId");
   if(!orderId||!/^[A-Za-z0-9_-]{8,192}$/.test(orderId))return reply({error:"A valid order ID is required."},400);
   const base=env.SQUARE_ENVIRONMENT==="live"?"https://connect.squareup.com":"https://connect.squareupsandbox.com";
   const headers={"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Square-Version":API_VERSION};
   const orderRes=await fetch(base+"/v2/orders/"+encodeURIComponent(orderId),{headers});
   const orderData=await orderRes.json();
   if(!orderRes.ok||!orderData.order)return reply({error:"We could not verify this order yet."},404);
   const order=orderData.order;
   if(order.location_id!==env.SQUARE_LOCATION_ID)return reply({error:"Order location did not match."},403);
   const tender=Array.isArray(order.tenders)?order.tenders.find(t=>t.payment_id):null;
   if(!tender?.payment_id)return reply({paid:false,status:"PENDING",message:"Payment has not been confirmed yet."},200);
   const paymentRes=await fetch(base+"/v2/payments/"+encodeURIComponent(tender.payment_id),{headers});
   const paymentData=await paymentRes.json();
   if(!paymentRes.ok||!paymentData.payment)return reply({error:"Payment verification is temporarily unavailable."},502);
   const payment=paymentData.payment;
   const paid=payment.status==="COMPLETED"&&payment.order_id===orderId&&payment.location_id===env.SQUARE_LOCATION_ID;
   return reply({paid,status:payment.status,orderId,amount:payment.amount_money?.amount??null,currency:payment.amount_money?.currency??"USD",lineItems:(order.line_items||[]).map(x=>({name:x.name||"Bouquet",quantity:x.quantity||"1",total:x.total_money?.amount??null}))},200);
  }catch(e){return reply({error:e.message||"Order verification failed."},400);}
 }
 if(request.method==="POST"&&path==="/quote"){
  try{
   const d=await request.json(),entries=d.items;
   if(!Array.isArray(entries)||entries.length<1||entries.length>20)throw new Error("Your shopping bag must contain between 1 and 20 items.");
   const lines=[];let subtotal=0;
   for(const entry of entries){const quantity=Number(entry.quantity??1);if(!Number.isInteger(quantity)||quantity<1||quantity>6)throw new Error("Each bouquet quantity must be between 1 and 6.");const priced=pricedCustom(entry);subtotal+=priced.cents*quantity;lines.push({name:priced.line.name,quantity,total:priced.cents*quantity});}
   const fulfillment=d.fulfillment||{};let deliveryFee=0;
   if(fulfillment.type==="delivery"){if(!["Cary","Raleigh","Durham"].includes(fulfillment.city))throw new Error("Choose Cary, Raleigh, or Durham for local delivery.");deliveryFee=2500;}
   else if(fulfillment.type==="shipping"){if(!entries.every(isFoamOrder))throw new Error("Nationwide shipping is available for foam-rose bouquets only. Fresh roses must be picked up or locally delivered.");deliveryFee=2500;}
   else if(fulfillment.type!=="pickup")throw new Error("Choose pickup, local delivery, or nationwide shipping.");
   return reply({items:lines,subtotal,deliveryFee,total:subtotal+deliveryFee});
  }catch(e){return reply({error:e.message||"Unable to calculate your order."},400);}
 }
 if(request.method!=="POST"||path!=="/create-checkout")return reply({error:"Not found"},404);
 try{
  if(!env.SQUARE_ACCESS_TOKEN||!env.SQUARE_LOCATION_ID)throw new Error("Square credentials are not configured.");
  const d=await request.json();
  if(Array.isArray(d.items)){
   const customer=d.customer||{},fulfillment=d.fulfillment||{};
   const customerName=String(customer.name||"").trim().slice(0,100),customerEmail=String(customer.email||"").trim().toLowerCase();
   if(customerName.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))throw new Error("Enter a valid name and email address.");
   if(!["pickup","delivery","shipping"].includes(fulfillment.type))throw new Error("Choose pickup, local delivery, or nationwide shipping.");
   if(!/^\d{4}-\d{2}-\d{2}$/.test(String(fulfillment.requestedDate||"")))throw new Error("Choose a valid requested date.");
   if(["pickup","delivery"].includes(fulfillment.type)&&!["10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","12:30 PM","1:00 PM","1:30 PM","2:00 PM","2:30 PM","3:00 PM","3:30 PM","4:00 PM","4:30 PM","5:00 PM","5:30 PM","6:00 PM"].includes(fulfillment.requestedTime))throw new Error("Choose an available pickup or delivery appointment time.");
   const requestedDay=Date.parse(String(fulfillment.requestedDate)+"T12:00:00Z");
   if(!Number.isFinite(requestedDay)||new Date(requestedDay).toISOString().slice(0,10)!==fulfillment.requestedDate)throw new Error("Choose a real calendar date.");
   const todayLocal=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
   const todayDay=Date.parse(todayLocal+"T12:00:00Z"),daysNotice=Math.floor((requestedDay-todayDay)/86400000);
   const requires48Hours=true;
   const rushRequested=fulfillment.rushRequested===true;
   if(daysNotice<0)throw new Error("Choose today or a future requested date.");
   if(daysNotice<=1&&!rushRequested)throw new Error("Same-day and next-day requests must be submitted as rush requests and require approval.");
   if(rushRequested&&daysNotice>1)throw new Error("Rush requests are only for same-day or next-day dates.");
   const appointmentTime=["pickup","delivery"].includes(fulfillment.type)?fulfillment.requestedTime:"12:00 PM";
   const appointmentMs=easternDateTimeMs(fulfillment.requestedDate,appointmentTime),noticeMs=appointmentMs-Date.now();
   if(noticeMs<=0)throw new Error("That appointment time has already passed. Choose a future date and time.");
   if(!rushRequested&&noticeMs<(requires48Hours?48*60*60*1000:24*60*60*1000))throw new Error("Regular orders require at least 48 full hours before the requested appointment. Choose a later time or submit a rush request for approval.");
   let deliveryFee=0,fulfillmentNote="Pickup";
   if(fulfillment.type==="shipping"){if(!d.items.every(isFoamOrder))throw new Error("Nationwide shipping is available for foam-rose bouquets only. Fresh roses must be picked up or locally delivered.");const shipAddress=String(fulfillment.shippingAddress||"").trim();if(shipAddress.length<10||!/^[0-9]{5}(?:-[0-9]{4})?$/.test(String(fulfillment.zip||"")))throw new Error("Enter a complete shipping address and ZIP code.");deliveryFee=2500;fulfillmentNote="Nationwide shipping";}
   if(fulfillment.type==="delivery"){const city=String(fulfillment.city||"");if(!["Cary","Raleigh","Durham"].includes(city)||String(fulfillment.address||"").trim().length<5||!/^\d{5}$/.test(String(fulfillment.zip||"")))throw new Error("Delivery is available only to complete Cary, Raleigh, or Durham addresses.");deliveryFee=2500;fulfillmentNote="Local delivery · "+city;}
   if(d.items.length<1||d.items.length>20)throw new Error("Your shopping bag must contain between 1 and 20 items.");
   const lines=[];
   for(const entry of d.items){
    const quantity=Number(entry.quantity??1);
    if(!Number.isInteger(quantity)||quantity<1||quantity>6)throw new Error("Each bouquet quantity must be between 1 and 6.");
    const priced=pricedCustom(entry);
    priced.line.quantity=String(quantity);
    lines.push(priced.line);
   }
   const base=env.SQUARE_ENVIRONMENT==="live"?"https://connect.squareup.com":"https://connect.squareupsandbox.com";
   if(deliveryFee){if(fulfillment.type==="shipping")lines.push(item("Nationwide foam-rose shipping",deliveryFee,"Shipping address: "+String(fulfillment.shippingAddress).trim().slice(0,180)+", ZIP "+fulfillment.zip));else lines.push(item("Local delivery · "+fulfillment.city,deliveryFee,"Delivery address: "+String(fulfillment.address).trim().slice(0,120)+", "+fulfillment.city+", NC "+fulfillment.zip));}
   const customerNotes=String(customer.notes||"").trim().slice(0,160);
   const orderNote=((rushRequested?"RUSH REQUEST PENDING APPROVAL · $50 fee only if approved; not charged at checkout · ":"")+"Requested: "+fulfillment.requestedDate+(["pickup","delivery"].includes(fulfillment.type)?" · Appointment: "+fulfillment.requestedTime:"")+" · "+fulfillmentNote+" · Customer: "+customerName.slice(0,60)+" · Email: "+customerEmail.slice(0,100)+(customerNotes?" · Notes: "+customerNotes:"")).slice(0,rushRequested?350:500);
   const res=await fetch(base+"/v2/online-checkout/payment-links",{method:"POST",headers:{"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Content-Type":"application/json","Square-Version":API_VERSION},body:JSON.stringify({idempotency_key:crypto.randomUUID(),order:{location_id:env.SQUARE_LOCATION_ID,line_items:lines,note:orderNote},pre_populated_data:{buyer_email:customerEmail},checkout_options:{redirect_url:env.SQUARE_REDIRECT_URL||(env.SQUARE_ENVIRONMENT==="live"?"https://theprettyarrangement-hub.github.io/theprettyarrangement/thank-you.html":new URL("/sandbox-thank-you",request.url).toString())}})});
   const result=await res.json();
   if(!res.ok||!result.payment_link?.url)return reply({error:result.errors?.map(e=>e.detail||e.code).join("; ")||"Square could not create checkout."},502);
   return reply({checkoutUrl:result.payment_link.url,orderId:result.payment_link.order_id});
  }
  const type=d.type,qty=Number(d.quantity),prices=type==="fresh"?FRESH:type==="foam"?FOAM:null;
  if(!prices||!prices[qty])throw new Error("Invalid rose type or quantity.");
  const colors=list(d.colors,type==="fresh"?FRESH_COLORS:FOAM_COLORS,"rose colors",3);
  if(!colors.length)throw new Error("Choose at least one rose color.");
  const flowers=list(d.flowers,Object.keys(FLOWERS),"flowers");
  const finishing=list(d.finishing,Object.keys(FINISHING),"finishing touches");
  const extras=list(d.extras,Object.keys(EXTRAS),"add-ons");
  if(typeof d.wrap!=="string"||!(d.wrap in WRAPS))throw new Error("Invalid wrapping selection.");
  const lines=[item((type==="fresh"?"Fresh":"Foam")+" roses · "+qty,prices[qty],"Rose colors: "+colors.join(", "))];
  if(colors.length>1)lines.push(item("Additional rose colors ("+(colors.length-1)+")",(colors.length-1)*1000));
  flowers.forEach(n=>lines.push(item(n,FLOWERS[n])));
  lines.push(item(d.wrap,WRAPS[d.wrap],"Wrapping color: "+String(d.wrapColor||"").slice(0,40)));
  const ribbon=String(d.ribbonText||"").trim().slice(0,45);
  if(ribbon)lines.push(item("Personalized ribbon",1000,"Wording: "+ribbon+"; color: "+String(d.ribbonColor||"").slice(0,30)));
  finishing.forEach(n=>lines.push(item(n,FINISHING[n])));
  extras.forEach(n=>lines.push(item(n,EXTRAS[n])));
  const note=["Custom bouquet","Type: "+type,"Quantity: "+qty,"Colors: "+colors.join(", "),"Flowers: "+(flowers.join(", ")||"None"),"Wrap: "+d.wrap+" / "+String(d.wrapColor||""),"Ribbon: "+(ribbon||"None")+" / "+String(d.ribbonColor||""),"Finishing: "+(finishing.join(", ")||"None"),"Extras: "+(extras.join(", ")||"None")].join(" | ").slice(0,500);
  const base=env.SQUARE_ENVIRONMENT==="live"?"https://connect.squareup.com":"https://connect.squareupsandbox.com";
  const res=await fetch(base+"/v2/online-checkout/payment-links",{method:"POST",headers:{"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Content-Type":"application/json","Square-Version":API_VERSION},body:JSON.stringify({idempotency_key:crypto.randomUUID(),order:{location_id:env.SQUARE_LOCATION_ID,line_items:lines},checkout_options:{redirect_url:env.SQUARE_REDIRECT_URL||(env.SQUARE_ENVIRONMENT==="live"?"https://theprettyarrangement-hub.github.io/theprettyarrangement/thank-you.html":new URL("/sandbox-thank-you",request.url).toString())},payment_note:note})});
  const result=await res.json();
  if(!res.ok||!result.payment_link?.url)return reply({error:result.errors?.map(e=>e.detail||e.code).join("; ")||"Square could not create checkout."},502);
  return reply({checkoutUrl:result.payment_link.url,orderId:result.payment_link.order_id});
 }catch(e){return reply({error:e.message||"Checkout failed."},400);}
}};
