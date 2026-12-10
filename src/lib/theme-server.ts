import {getPrisma} from './prisma';
import {findTheme, themes} from './themes';
export async function readTheme(){
 const db=getPrisma(); if(!db) throw Error('Database unavailable');
 const row=await db.storeTheme.findUnique({where:{id:'storefront'}});
 const now=new Date();
 const scheduled=row?.automatic ? await db.themeSchedule.findFirst({where:{startsAt:{lte:now},endsAt:{gt:now}},orderBy:[{priority:'desc'},{startsAt:'desc'},{id:'asc'}]}) : null;
 return {automatic:row?.automatic??false,intensity:row?.intensity??'subtle',manual:row?.active??'signature',scheduled:scheduled?.theme??null,active:findTheme(scheduled?.theme??row?.active)?.id ?? 'signature',previous:findTheme(row?.previous)?.id ?? 'signature',updatedAt:row?.updatedAt ?? null};
}
export async function storefrontTheme(){try{const state=await readTheme();return {...(findTheme(state.active) ?? themes[0]),intensity:state.intensity};}catch{return {...themes[0],intensity:'subtle'};}}
