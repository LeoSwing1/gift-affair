import {NextRequest,NextResponse} from 'next/server';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
import {call,shiprocketReady,trackShipment} from '@/lib/integrations/shiprocket';
const fail=(error:string,status=400)=>NextResponse.json({error},{status});
export async function POST(req:NextRequest){
 if(!await isAdmin())return fail('Unauthorized',401);
 if(req.headers.get('sec-fetch-site')==='cross-site')return fail('Forbidden',403);
 const db=getPrisma(); if(!db||!shiprocketReady())return fail('Database or Shiprocket not configured',503);
 const b=await req.json().catch(()=>null); if(!b||typeof b.id!=='string'||!['create','awb','label','pickup','track'].includes(b.action))return fail('Invalid request');
 const o=await db.order.findUnique({where:{id:b.id},include:{items:true}});
 if(!o||o.paymentStatus!=='PAID'||!['CONFIRMED','PROCESSING','SHIPPED','OUT_FOR_DELIVERY'].includes(o.status))return fail('Eligible paid order required',409);
 const f=await db.fulfilment.upsert({where:{orderId:o.id},create:{orderId:o.id},update:{}});
 if(f.operation)return fail('Previous operation requires reconciliation before retrying',409);
 if(b.action==='create'&&(f.shipmentId||o.trackingNumber))return fail('Shipment or tracking already exists',409);
 if(b.action!=='create'&&!f.shipmentId)return fail('Create shipment first');
 if(b.action==='awb'&&f.awb||b.action==='pickup'&&f.pickupRequested)return fail('Already completed',409);
 if(['label','pickup'].includes(b.action)&&!f.awb)return fail('Assign AWB first');
 const a=o.recipientJson||{...o.addressJson,name:o.customerName,phone:o.phone};
 if(b.action==='create'&&(!a.name||!a.line1||!a.city||!a.state||!/^\d{6}$/.test(a.pincode)||!/^\d{10}$/.test(a.phone)||![b.weight,b.length,b.breadth,b.height].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=100)))return fail('Valid recipient address, phone and parcel dimensions required');
 const claim=await db.fulfilment.updateMany({where:{orderId:o.id,operation:null,updatedAt:f.updatedAt},data:{operation:b.action,error:null}}); if(!claim.count)return fail('Operation already running',409);
 try{
 let data:Record<string,unknown>={};
 const post=(path:string,body:unknown)=>call(path,{method:'POST',body:JSON.stringify(body)});
 if(b.action==='create'){
 const bill=o.addressJson;
 const r=await post('/orders/create/adhoc',{order_id:o.orderNumber,order_date:new Date(o.createdAt).toISOString().slice(0,10),pickup_location:process.env.SHIPROCKET_PICKUP_NAME||'Primary',billing_customer_name:o.customerName,billing_last_name:'',billing_address:bill.line1,billing_address_2:bill.line2||'',billing_city:bill.city,billing_state:bill.state,billing_pincode:bill.pincode,billing_country:'India',billing_email:o.email,billing_phone:o.phone,shipping_is_billing:!o.recipientJson,shipping_customer_name:a.name,shipping_last_name:'',shipping_address:a.line1,shipping_address_2:a.line2||'',shipping_city:a.city,shipping_state:a.state,shipping_pincode:a.pincode,shipping_country:'India',shipping_phone:a.phone,order_items:o.items.map((i:any)=>({name:i.productName,sku:i.productSlug||i.productId,units:i.quantity,selling_price:i.unitPricePaise/100})),payment_method:'Prepaid',sub_total:o.subtotalPaise/100,shipping_charges:o.shippingPaise/100,giftwrap_charges:o.giftWrapPaise/100,total_discount:o.discountPaise/100,weight:b.weight,length:b.length,breadth:b.breadth,height:b.height});
 if(!r.shipment_id||!r.order_id)throw Error('Missing provider IDs'); data={shipmentId:String(r.shipment_id),providerOrderId:String(r.order_id)};
 }else if(b.action==='awb'){
 const r=await post('/courier/assign/awb',{shipment_id:Number(f.shipmentId)});const x=r.response?.data;if(!x?.awb_code)throw Error('AWB not confirmed');data={awb:String(x.awb_code),courier:String(x.courier_name||'')};
 }else if(b.action==='label'){
 const r=await post('/courier/generate/label',{shipment_id:[Number(f.shipmentId)]});if(typeof r.label_url!=='string'||!r.label_url.startsWith('https://'))throw Error('Label unavailable');data={labelUrl:r.label_url};
 }else if(b.action==='pickup'){
 const r=await post('/courier/generate/pickup',{shipment_id:[Number(f.shipmentId)]});if(Number(r.pickup_status)!==1)throw Error('Pickup not confirmed');data={pickupRequested:true};
 }else{const r=await trackShipment(f.shipmentId);if(!r)throw Error('Tracking unavailable');data={providerStatus:String(r.status)};}
 await db.$transaction(async(tx:any)=>{await tx.fulfilment.update({where:{orderId:o.id},data:{...data,operation:null}});if(b.action==='awb')await tx.order.update({where:{id:o.id},data:{trackingNumber:data.awb,courierName:data.courier}});});
 return NextResponse.json({ok:true});
 }catch{await db.fulfilment.update({where:{orderId:o.id},data:{error:'Provider result uncertain. Reconcile in Shiprocket before retrying.',...(['label','track'].includes(b.action)?{operation:null}:{})}}).catch(()=>undefined);return fail('Provider result uncertain. Check Shiprocket before retrying.',502);}
}
