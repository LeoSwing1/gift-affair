export function rankGifts<T extends {stock:number;price:number;name:string;category?:string;occasions?:string[];tags?:string[]}>(products:T[], occasion:string, budget:number){
 const term=occasion.trim().toLowerCase();
 const score=(p:T)=>[p.name,p.category,...(p.occasions??[]),...(p.tags??[])].filter(v=>typeof v==='string'&&term&&v.toLowerCase().includes(term)).length;
 return products.filter(p=>p.stock>0&&p.price<=budget).sort((a,b)=>score(b)-score(a)||a.price-b.price||a.name.localeCompare(b.name));
}
