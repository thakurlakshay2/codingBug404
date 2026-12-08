export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1950;
export const shots = [
  {id:'S01_HOOK',start:0,end:180, camera:[{f:0,p:[0,2.2,12],t:[0,1,0],fov:36},{f:90,p:[0,1.2,8],t:[0,1,0],fov:32},{f:180,p:[0,1.4,7],t:[0,1,0],fov:34}]},
  {id:'S02_PROBLEM',start:180,end:480,camera:[{f:180,p:[0,2,10],t:[0,1,0],fov:38},{f:330,p:[-3,2,7],t:[0,1,0],fov:34},{f:480,p:[-1,1,6],t:[0,1,0],fov:32}]},
  {id:'S03_REVEAL',start:480,end:780,camera:[{f:480,p:[0,3,12],t:[0,1,0],fov:38},{f:630,p:[2,2,7],t:[0,1,0],fov:32},{f:780,p:[0,1.5,5],t:[0,1,0],fov:30}]},
  {id:'S04_HIT_MISS',start:780,end:1170,camera:[{f:780,p:[0,1.8,9],t:[0,1,0],fov:34},{f:930,p:[-2,2,6],t:[0,1,0],fov:32},{f:1050,p:[2,1.5,6],t:[0,1,0],fov:32},{f:1170,p:[0,2,9],t:[0,1,0],fov:36}]},
  {id:'S05_TTL_INVALIDATION',start:1170,end:1560,camera:[{f:1170,p:[0,3,10],t:[0,1,0],fov:36},{f:1365,p:[2,2,6],t:[0,1,0],fov:32},{f:1560,p:[0,1.5,8],t:[0,1,0],fov:34}]},
  {id:'S06_PAYOFF',start:1560,end:1950,camera:[{f:1560,p:[0,2,11],t:[0,1,0],fov:38},{f:1755,p:[0,2,6],t:[0,1,0],fov:30},{f:1950,p:[0,2,8],t:[0,1,0],fov:34}]}
] as const;
export const subtitles = [
  [0,72,'Tumhara favourite app slow kyun ho jaata hai?'],[72,180,'Har baar data zero se laana padta hai.'],
  [180,270,'Socho ek busy restaurant hai.'],[270,390,'Har customer menu maange… kitchen database tak bhaagta hai.'],[390,480,'Same menu. Same query. Baar-baar.'],
  [480,600,'Yahin enter hota hai Redis.'],[600,780,'Database ke paas ek ultra-fast memory shelf.'],
  [780,900,'Pehli baar? Cache MISS.'],[900,1050,'Database se data lao… aur Redis mein rakh do.'],[1050,1170,'Agli baar? Cache HIT. Seedha memory se.'],
  [1170,1290,'Par memory mein purana data reh gaya toh?'],[1290,1410,'TTL: data ki expiry timer.'],[1410,1560,'Update hua? Cache key invalidate karo.'],
  [1560,1710,'Redis database ko replace nahi karta.'],[1710,1830,'Woh repeated reads ka shortcut banata hai.'],[1830,1950,'Less database load. Faster app. That is caching.']
] as const;
