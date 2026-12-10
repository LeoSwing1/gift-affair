export const themes = [
 ['signature','Signature Luxury','#8e3cc0','#5a1769','#c9a15b','#fbf6fd','Make the moment mean more.'],
 ['christmas','Christmas','#a31e35','#174c38','#d6b36a','#fff7e7','Unwrap the magic of Christmas'],
 ['valentine','Valentine’s Day','#a50940','#7c123d','#f38aa8','#fff3f6','Love, beautifully wrapped'],
 ['diwali','Diwali','#8a4510','#4a176f','#eac36c','#fff2d9','Light up their celebrations'],
 ['holi','Holi','#a62676','#7428a4','#ffb52d','#fff0fa','Unwrap a world of colour'],
 ['easter','Easter','#68518c','#4b386a','#b8d8a9','#fff9df','Little surprises, joyful moments'],
 ['black-friday','Black Friday','#806127','#141414','#d7b46a','#f5f3ef','Exceptional gifts. Exceptional offers.'],
 ['summer','Summer','#a24b24','#783b20','#ffad32','#fff5d9','A little sunshine in every box'],
 ['autumn','Autumn','#9c492c','#793b22','#cf813d','#f6eadb','Warm wishes, beautifully wrapped'],
 ['rainy','Rainy Season','#315b75','#234357','#a9c9ca','#edf4f7','Make rainy days brighter'],
 ['winter','Winter','#315478','#21374f','#c9a76b','#e5edf5','Wrap them in warmth'],
].map(([id,name,accent,dark,gold,cream,headline])=>({id,name,accent,dark,gold,cream,headline}));
export const findTheme=(id:unknown)=>themes.find(t=>t.id===id);
