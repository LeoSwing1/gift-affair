import {getPrisma} from './prisma';
export {rankGifts} from './gift-ranking';
export async function currentCampaign(){const db=getPrisma();if(!db)throw Error('Database unavailable');const now=new Date();return db.storeCampaign.findFirst({where:{active:true,startsAt:{lte:now},endsAt:{gt:now}},orderBy:[{priority:'desc'},{startsAt:'desc'},{id:'asc'}],select:{headline:true,message:true,imageUrl:true}});}
