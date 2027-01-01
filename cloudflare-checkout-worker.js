const API_VERSION = "2026-12-16";
const FRESH={25:8500,36:11500,50:14500,75:16500,100:30000,125:36000,150:41500,200:56000};
const FOAM={25:5500,36:8000,50:10000,75:15000,100:19500};
const FLOWERS={"Stargazer Lilies":2500,"White Lilies":2500,"Baby’s Breath":1000,"Greenery":800};
const FINISHING={"Teddy Bears":1000,"Character Plushies":1800,"Butterflies":500,"Gold Crown":500,"Silver Crown":500,"Diamond Pins":1000,"Pearl Pins":1000,"Gold Happy Birthday Topper":1000};
const EXTRAS={"Pearl Mesh":1000,"Balloon Bundle":2500,"Foil Heart Balloons":1000};
const WRAPS={"Pointed Wrap":0,"Pointed wrap":0,"Ruffle Wrap":1000,"Custom Two-Tone Wrap":1500};
const FRESH_COLORS=["Red","Pink","Hot Pink","White","Lavender","Yellow","Royal Blue","Blush","Ivory","Peach","Burgundy"];
const FOAM_COLORS=["White","Pink","Hot Pink","Red","Burgundy","Orange","Peach","Yellow","Mint Green","Lavender","Purple","Black","Royal Blue","Ivory"];
function reply(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json","access-control-allow-origin":"*","access-control-allow-methods":"POST, GET, OPTIONS","access-control-allow-headers":"Content-Type"}});}
function list(value,allowed,label,max=30){if(!Array.isArray(value)||value.length>max||value.some(x=>typeof x!=="string"||!allowed.includes(x))||new Set(value).size!==value.length)throw new Error("Invalid "+label+" selection.");return value;}
function item(name,cents,note){return {name,quantity:"1",base_price_money:{amount:cents,currency:"USD"},...(note?{note}:{})};}
export default {async fetch(request,env){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, GET, OPTIONS","access-control-allow-headers":"Content-Type"}});
 const path=new URL(request.url).pathname;
 if(request.method==="GET"&&path==="/")return reply({service:"The Pretty Arrangements Square checkout",status:"ready"});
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
 if(request.method!=="POST"||path!=="/create-checkout")return reply({error:"Not found"},404);
 try{
  if(!env.SQUARE_ACCESS_TOKEN||!env.SQUARE_LOCATION_ID)throw new Error("Square credentials are not configured.");
  const d=await request.json(),type=d.type,qty=Number(d.quantity),prices=type==="fresh"?FRESH:type==="foam"?FOAM:null;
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
  const res=await fetch(base+"/v2/online-checkout/payment-links",{method:"POST",headers:{"Authorization":"Bearer "+env.SQUARE_ACCESS_TOKEN,"Content-Type":"application/json","Square-Version":API_VERSION},body:JSON.stringify({idempotency_key:crypto.randomUUID(),order:{location_id:env.SQUARE_LOCATION_ID,line_items:lines},checkout_options:{redirect_url:"https://theprettyarrangement-hub.github.io/theprettyarrangement/thank-you.html"},payment_note:note})});
  const result=await res.json();
  if(!res.ok||!result.payment_link?.url)return reply({error:result.errors?.map(e=>e.detail||e.code).join("; ")||"Square could not create checkout."},502);
  return reply({checkoutUrl:result.payment_link.url,orderId:result.payment_link.order_id});
 }catch(e){return reply({error:e.message||"Checkout failed."},400);}
}};
