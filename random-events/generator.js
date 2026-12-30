// Site-styled, keyboard/controller-friendly confirmation and warning dialogs.
function farmDialog(message,{title='Please Confirm',confirm=false,confirmLabel='Confirm',onConfirm=()=>{}}={}){
 const previous=document.activeElement;
 const overlay=document.createElement('div');overlay.className='farm-dialog-overlay';
 overlay.setAttribute('role','presentation');
 const panel=document.createElement('div');panel.className='farm-dialog';panel.setAttribute('role','alertdialog');panel.setAttribute('aria-modal','true');
 const heading=document.createElement('h2');heading.textContent=title;heading.id='farm-dialog-title';panel.setAttribute('aria-labelledby',heading.id);
 const description=document.createElement('p');description.textContent=message;description.id='farm-dialog-description';panel.setAttribute('aria-describedby',description.id);
 const actions=document.createElement('div');actions.className='farm-dialog-actions';
 const close=()=>{overlay.remove();previous?.focus?.()};
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent=confirm?'Cancel':'OK';cancel.className='farm-dialog-cancel';cancel.onclick=close;
 actions.append(cancel);
 if(confirm){const yes=document.createElement('button');yes.type='button';yes.textContent=confirmLabel;yes.className='farm-dialog-confirm';yes.onclick=()=>{close();onConfirm()};actions.append(yes)}
 panel.append(heading,description,actions);overlay.append(panel);document.body.append(overlay);
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();close()}else if(e.key==='Tab'){const buttons=[...actions.querySelectorAll('button')];const i=buttons.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[0].focus()}}});
 cancel.focus();
}
const $=id=>document.getElementById(id);
const mobilePlay=window.matchMedia('(max-width: 760px) and (pointer: coarse)');
const mobileTools=$('mobileTools');
const calendarPrompt=$('calendarNextStep');
const calendarPromptText=$('calendarNextStepText');
const calendarPromptButton=$('calendarNextStepButton');
let calendarPromptType=null;
let calendarPromptMessage='';

function nextDateLabel(){
 const c=state.calendar;
 return c.day<c.daysPerMonth?`Advance to Day ${c.day+1}`:`Advance to ${months[(c.month+1)%12]}`;
}
function renderCalendarPrompt(){
 if(!calendarPrompt)return;
 calendarPrompt.hidden=!calendarPromptType||!state.tracking||!state.calendar;
 if(calendarPrompt.hidden)return;
 const pending=requiredFarmActions().length;
 const showActions=calendarPromptType==='pending'&&pending>0;
 calendarPromptText.textContent=showActions
  ? `Complete ${pending} pending event action${pending===1?'':'s'} before moving the date on.`
  : calendarPromptType==='pending'?'All required actions are complete. You can move the date on.':calendarPromptMessage;
 calendarPromptButton.textContent=showActions?'View required actions':nextDateLabel();
 calendarPromptButton.onclick=showActions?viewCalendarActions:()=>{
  advance();
  if(calendarPrompt.hidden)$('generate').focus();
 };
}
function showCalendarPrompt(type,message='',moveFocus=true){
 calendarPromptType=type;
 calendarPromptMessage=message;
 renderCalendarPrompt();
 if(moveFocus&&!calendarPrompt.hidden)calendarPromptButton.focus();
}
function viewCalendarActions(){
 const mobilePending=$('mobilePending');
 if(mobilePlay.matches&&mobilePending&&!mobilePending.hidden){
  mobilePending.open=true;
  $('mobilePendingLabel').focus();
  return;
 }
 ongoingOpen=true;
 dashboardOpen='actions';
 renderFarmDashboard();
 syncCleanLayout();
 const action=$('farmEventDashboard').querySelector('.fsg-dash-row .fsg-dash-done');
 action?.focus();
}
if(mobileTools){
 mobileTools.onclick=()=>{
  const open=$('farmEventsGame').classList.toggle('tools-open');
  mobileTools.setAttribute('aria-expanded',String(open));
  mobileTools.textContent=open?'Hide Dashboard':'Farm Dashboard';
 };
 mobilePlay.addEventListener('change',()=>{
  if(state.current)showEvent(state.current);
  else renderBannerCompletion();
 });
}
const dedicatedEventImages={
 'weather-2026-23':'weather/agricultural-supply-disruption.webp',
 'book-04-097':'supplies-storage/damaged-silage-wrap.webp',
 'book-07-217':'dealership/implement-demonstration.webp',
 'book-07-232':'dealership/vintage-tractor-draw.webp',
};
const mobileEventImages=new Set([
 ...Object.values(dedicatedEventImages),
 "animals/alpacas.webp",
 "animals/bees.webp",
 "animals/category-3.webp",
 "animals/cattle.webp",
 "animals/chickens.webp",
 "animals/event-3.webp",
 "animals/goats.webp",
 "animals/horses.webp",
 "animals/pigs.webp",
 "animals/sheep.webp",
 "animals/water-buffalo.webp",
 "category-0.webp",
 "category-1.webp",
 "category-2.webp",
 "category-3.webp",
 "category-4.webp",
 "category-5.webp",
 "category-6.webp",
 "category-7.webp",
 "category-8.webp",
 "category-9.webp",
 "challenges/cab-view-only.webp",
 "challenges/category-8.webp",
 "challenges/early-finish.webp",
 "challenges/event-8.webp",
 "challenges/late-start.webp",
 "challenges/limited-fleet.webp",
 "challenges/manual-challenge.webp",
 "challenges/no-ai-day.webp",
 "challenges/no-buying-day.webp",
 "challenges/no-buying.webp",
 "challenges/no-contracts.webp",
 "challenges/no-front-loader.webp",
 "challenges/no-gps.webp",
 "challenges/no-leasing.webp",
 "challenges/no-selling.webp",
 "challenges/no-shortcuts.webp",
 "challenges/no-teleporting.webp",
 "challenges/old-school-day.webp",
 "challenges/oldest-first.webp",
 "challenges/one-brand-only.webp",
 "challenges/one-field-at-a-time.webp",
 "challenges/one-tractor-day.webp",
 "challenges/road-rules.webp",
 "challenges/small-equipment-day.webp",
 "challenges/smallest-tractor.webp",
 "challenges/trailer-limit.webp",
 "community/category-9.webp",
 "community/charity-appeal.webp",
 "community/charity-auction.webp",
 "community/charity-tractor-run.webp",
 "community/christmas-market.webp",
 "community/christmas-parade.webp",
 "community/community-help.webp",
 "community/community-project.webp",
 "community/early-finish.webp",
 "community/event-9.webp",
 "community/farm-open-day.webp",
 "community/fete-hog-roast.webp",
 "community/fete-raffle.webp",
 "community/film-location.webp",
 "community/harvest-supper.webp",
 "community/local-barbecue.webp",
 "community/local-bonfire.webp",
 "community/local-emergency.webp",
 "community/open-day-machinery-display.webp",
 "community/road-closure.webp",
 "community/school-visit.webp",
 "community/summer-fete.webp",
 "community/tractor-rally.webp",
 "community/village-feast.webp",
 "community/village-show.webp",
 "community/vintage-show.webp",
 "community/winter-road-help.webp",
 "community.webp",
 "contracts-neighbours/category-6.webp",
 "contracts-neighbours/crop-delivery.webp",
 "contracts-neighbours/event-6.webp",
 "contracts-neighbours/merchant-haulage.webp",
 "contracts-neighbours/neighbour-bales.webp",
 "contracts-neighbours/wheat-contract.webp",
 "crops-fields/01-crops-fields-universal.webp",
 "crops-fields/02-crop-spraying.webp",
 "crops-fields/03-fertiliser-spreading.webp",
 "crops-fields/04-ploughing.webp",
 "crops-fields/05-field-cultivation.webp",
 "crops-fields/06-harvesting-grain-trailer.webp",
 "crops-fields/07-waterlogged-field.webp",
 "crops-fields/08-muddy-field-cultivation.webp",
 "crops-fields/category-1.webp",
 "crops-fields/event-1.webp",
 "dealership/category-7.webp",
 "dealership/dealer-workshop.webp",
 "dealership/event-7.webp",
 "dealership/harvester-demo.webp",
 "dealership/tractor-demo.webp",
 "dealership/tractor-lineup.webp",
 "event-0.webp",
 "event-1.webp",
 "event-2.webp",
 "event-3.webp",
 "event-4.webp",
 "event-5.webp",
 "event-6.webp",
 "event-7.webp",
 "event-8.webp",
 "event-9.webp",
 "fields.webp",
 "finance/category-5.webp",
 "finance/event-5.webp",
 "finance/farm-accounts.webp",
 "finance/farm-income.webp",
 "finance/farm-repairs.webp",
 "finance.webp",
 "machinery/baler-breakdown.webp",
 "machinery/category-2.webp",
 "machinery/event-2.webp",
 "machinery/machinery-baler.webp",
 "machinery/machinery-engine.webp",
 "machinery/machinery-harvester.webp",
 "machinery/machinery-puncture.webp",
 "machinery/machinery-seeder.webp",
 "machinery/machinery-trailer.webp",
 "machinery/machinery-workshop.webp",
 "machinery/machinery-yard.webp",
 "machinery.webp",
 "rain-tractor.webp",
 "supplies-storage/category-4.webp",
 "supplies-storage/event-4.webp",
 "supplies-storage/feed-bale-store.webp",
 "supplies-storage/grain-silo.webp",
 "supplies-storage/supplier-delivery.webp",
 "weather/category-0.webp",
 "weather/drought.webp",
 "weather/dry-spell.webp",
 "weather/dust-storm.webp",
 "weather/early-frost.webp",
 "weather/event-0.webp",
 "weather/exceptional-growing-conditions.webp",
 "weather/fallen-tree.webp",
 "weather/heatwave.webp",
 "weather/heavy-rain.webp",
 "weather/high-winds.webp",
 "weather/insurance-claim-successful.webp",
 "weather/late-frost.webp",
 "weather/late-start.webp",
 "weather/lightning-strike.webp",
 "weather/persistent-rain.webp",
 "weather/power-outage.webp",
 "weather/prolonged-sunshine.webp",
 "weather/severe-cold-weather.webp",
 "weather/severe-flooding.webp",
 "weather/storm-damage.webp",
 "weather/sudden-temperature-drop.webp",
 "weather/wet-harvest.webp",
 "weather/widespread-flooding.webp",
 "weather.webp",
]);
const categorySlugs=FSGFarmSetup.eventCategories.map(([,slug])=>slug);
const cats=FSGFarmSetup.eventCategories.map(([name])=>name);
// Test content only; revised website events will replace these entries.
const events=Object.keys(window.FSG_EVENT_CATEGORIES).sort((a,b)=>Number(a)-Number(b)).flatMap(k=>window.FSG_EVENT_CATEGORIES[k]);
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const KEY='fsg-first-events-test-v1';
let state={selected:cats.map((_,i)=>i),current:null,used:[],active:[],categoriesOpen:true,tracking:false,calendar:null,frequency:'manual',count:'1',periodKey:null,periodEvents:[],scheduleAnchor:null,monthSeen:{},lastGenerated:null,sequence:0,animalsOwned:[],cropsOwned:[],tractorsOwned:[],dealershipPacks:[],areaUnit:'acres',currency:'GBP',minEvents:null,maxEvents:null};
try{const s=window.FSGCloudFarm ? window.FSGCloudFarm.progress : JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')state={...state,...s}}catch(e){}
if(!Array.isArray(state.selected))state.selected=cats.map((_,i)=>i);
if(!Array.isArray(state.active))state.active=[];
delete state.completionNotices;
if(!Array.isArray(state.periodEvents))state.periodEvents=[];
if(!Number.isSafeInteger(state.sequence)||state.sequence<0)state.sequence=0;
// Older saves can contain reused instance IDs. Match copies by event type and
// creation date as well, so one card cannot display another event's status.
function eventKey(event){
 return JSON.stringify([event.id,event.eventId,event.created?.year??0,event.created?.month??null,event.created?.day??null]);
}

if(!Array.isArray(state.used))state.used=[];
Object.assign(state, FSGFarmSetup.normalize(window.FSGCloudFarm?.setup ?? FSGFarmSetup.load()));
if(!['acres','hectares'].includes(state.areaUnit))state.areaUnit='acres';
if(!['GBP','EUR','USD'].includes(state.currency))state.currency='GBP';
// Existing farms retain their previous fixed event count as their initial range.
if(state.minEvents===null||!Number.isFinite(Number(state.minEvents)))state.minEvents=state.count==='random'?1:Number(state.count)||1;
if(state.maxEvents===null||!Number.isFinite(Number(state.maxEvents)))state.maxEvents=state.count==='random'?10:Number(state.count)||1;
state.minEvents=Math.max(0,Math.min(10,Number(state.minEvents)));
state.maxEvents=Math.max(state.minEvents,Math.min(10,Number(state.maxEvents)));
const currencySymbols={GBP:'£',EUR:'€',USD:'$'};
function currencySymbol(){return currencySymbols[state.currency]||'£'}
function currencyText(value){return String(value??'').replace(/£/g,currencySymbol())}
function money(n){return currencySymbol()+Math.round(n).toLocaleString('en-GB')}
state.animalsOwned=[...new Set(state.animalsOwned.map(a=>a==='Cows'?'Cattle':a))];
if(!state.monthGenerated||typeof state.monthGenerated!=='object')state.monthGenerated={};
if(state.calendar){state.calendar.daysPerMonth=Math.max(1,Math.min(28,Number(state.calendar.daysPerMonth)||1));state.calendar.day=Math.max(1,Math.min(state.calendar.daysPerMonth,Number(state.calendar.day)||1));}
if(!state.monthSeen||typeof state.monthSeen!=='object')state.monthSeen={};
if(!Array.isArray(state.weatherHistory))state.weatherHistory=[];
if(!Array.isArray(state.insuranceClaims))state.insuranceClaims=[];

// Upgrade existing, unstarted Machinery Events without resetting the player's farm.
// Earlier versions saved the entire instruction in the description and sometimes
// started the waiting timer before the player confirmed the required action.
function updateSavedMachineryEvents(){
 const source=new Map((window.FSG_EVENT_CATEGORIES?.[2]||[]).map(e=>[e.id,e]));
 const changed=new Map();
 for(const item of state.active){
  if(item.category!==2||item.completed||!source.has(item.eventId))continue;
  const original=source.get(item.eventId);
  // Only migrate events which have not actually started counting down.
  // Respect any action already confirmed or elapsed waiting time.
  if(item.started || (item.total>0 && item.remaining<item.total))continue;
  if(!item.machineryActionMigrated){
   let template=original.template;
   if(item.duration?.label)template=template.replace('{duration}',item.duration.label);
   item.description=naturalDurationSentence(template);
   item.machineryActionMigrated=true;
   if(item.total>0)item.actionRequired=true;
   else if(original.eventType==='action')item.actionRequired=true;
   changed.set(eventKey(item),item);
  }
 }
 for(const item of state.periodEvents){const replacement=changed.get(eventKey(item));if(replacement)Object.assign(item,replacement)}
 if(state.current&&changed.has(eventKey(state.current)))Object.assign(state.current,changed.get(eventKey(state.current)));
 if(changed.size)persist();
}

updateSavedMachineryEvents();
function updateCalculator(){const price=Math.max(0,Number($('calcPrice').value)||0);const pct=Math.min(100,Math.max(0,Number($('calcPercent').value)||0));const saving=price*pct/100;const isDiscount=$('calcKind').value==='discount';$('calcResult').innerHTML=isDiscount?`<strong>Receive ${money(saving)} from your Payment Farm</strong><div>Final purchase cost: ${money(price-saving)}</div>`:`<strong>Receive ${money(saving)} from your Payment Farm</strong><div>Total sale value: ${money(price+saving)}</div>`;}
const calcPriceOptions=$('calcPriceOptions');
[1000,5000,10000,25000,50000,100000,250000,500000].forEach(price=>{const b=document.createElement('button');b.type='button';b.dataset.price=String(price);b.textContent=money(price);b.addEventListener('click',()=>{$('calcPrice').value=String(Math.max(0,Number($('calcPrice').value)||0)+price);updateCalculator()});calcPriceOptions.append(b)});

$('calcClear').addEventListener('click',()=>{$('calcPrice').value='0';updateCalculator()});
const calcPercentOptions=$('calcPercentOptions');
for(let pct=0;pct<=100;pct+=5){const btn=document.createElement('button');btn.type='button';btn.textContent=pct+'%';btn.setAttribute('aria-pressed',String(pct===Number($('calcPercent').value)));btn.addEventListener('click',()=>{$('calcPercent').value=String(pct);syncCalcPercentButtons();updateCalculator();});calcPercentOptions.append(btn)}
function syncCalcPercentButtons(){Array.from(calcPercentOptions.children).forEach(btn=>btn.setAttribute('aria-pressed',String(parseInt(btn.textContent,10)===Number($('calcPercent').value))))}
['calcPrice','calcPercent','calcKind'].forEach(id=>$(id).addEventListener('input',updateCalculator));$('calcToggle').addEventListener('click',()=>{const body=$('calcBody');body.hidden=!body.hidden;$('calcToggle').setAttribute('aria-expanded',String(!body.hidden));$('calcToggle').textContent=(body.hidden?'▸':'▾')+' Percentage & Payment Farm Calculator (optional tool)';});updateCalculator();
function persist(){
 const {customEvents, eventPool, ...progress}=state;
 if(window.FSGCloudFarm){window.FSGCloudFarm.save(progress);return;}
 try{localStorage.setItem(KEY,JSON.stringify(progress))}catch(e){}
}
function randomFrom(a){return a[Math.floor(Math.random()*a.length)]}
function dateLabel(c){return c?`${months[c.month]}, Year ${(c.year||0)+1}, Day ${c.day}`:'No farm calendar'}
function monthKey(){const c=state.calendar;return c?`${c.year||0}-${c.month}${state.frequency==='daily'?'-'+c.day:''}`:null}
// Shared duration rules for ALL event categories, not only weather.
// Long-term month-based events and instant events retain their own behaviour.
function untilNextMonth(){
 const {day=1,daysPerMonth=1}=state.calendar??{};
 const total=Math.max(1,daysPerMonth-day+1);
 return {amount:total,unit:'days',label:'until next month',total};
}
function sameDayDelay(){
 const time=randomFrom(['10 am','1 pm','2 pm','3 pm','4 pm']);
 return {amount:.5,unit:'days',label:`until ${time}`,total:1};
}
function durationFor(e){
 if(!e.duration)return null;
 if(e.fixedDays){const dpm=Math.max(1,Number(state.calendar?.daysPerMonth)||3);const n=e.fixedDays;return {amount:n,unit:'days',label:`${n} ${n===1?'day':'days'}`,total:Math.min(n,dpm)};}
 const dpm=Math.max(1,Math.min(28,Number(state.calendar?.daysPerMonth)||3));
 if(e.duration==='months'){
  const lo=Math.max(1,e.minMonths||1),hi=Math.max(lo,e.maxMonths||lo);
  const n=lo+Math.floor(Math.random()*(hi-lo+1));
  return {amount:n,unit:'months',label:`${n} ${n===1?'month':'months'}`,total:n*dpm};
 }
 // All day-based timed events draw a duration suited to the player's calendar.
 if(dpm===1){
  const roll=Math.random();
  if(roll<.35)return sameDayDelay();
  if(roll<.85||e.id!=='book-02-068')return untilNextMonth();
  return {amount:2,unit:'months',label:'2 months',total:2};
 }
 const max=dpm===2?1:dpm===3?2:dpm<=7?4:8;
 const n=1+Math.floor(Math.random()*max);
 return {amount:n,unit:'days',label:`${n} ${n===1?'day':'days'}`,total:n};
}
function isPendingOffer(e){
 if(e.c===3 && e.optionalOffer)return true;
 if(e.c!==7)return false;
 if(typeof e.optionalOffer==='boolean')return e.optionalOffer;
 const t=(e.t+' '+e.template).toLowerCase();
 return /next (tractor|machine|vehicle|implement|purchase|repair|upgrade|used|new)|towards (your|one|a|any)|discount on (one|your|the next)|voucher|trade-in bonus|customer reward|loyalty reward|free (repair|repaint|tune-up|fuel)|tyre upgrade|engine upgrade|parts voucher|dealer discount|seasonal promotion|attachment offer|used machinery deal/.test(t);
}
// Weather variations are selected once when the event is created and saved with the event.
const weatherPick=randomFrom;
const feedChoices={
 'Cattle':['hay bale','silage bale','TMR'], 'Water Buffalo':['hay bale','silage bale','TMR'],
 'Sheep':['hay bale','grass'], 'Goats':['hay bale','grass'], 'Horses':['hay bale'],
 'Pigs':['pig food'], 'Chickens':['chicken feed']
};
// Each incident is written for the farm's season, not just assigned a random weather cause.
function seasonalWeatherCause(month){
 const winter=[11,0,1].includes(month), summer=[5,6,7].includes(month);
 return weatherPick(winter?[
  'Snow and ice have delayed deliveries on local roads.',
  'Strong winds have brought down trees on nearby roads.',
  'Heavy rainfall has disrupted regional transport routes.'
 ]:summer?[
  'Thunderstorms have disrupted transport routes.',
  'High winds have brought down trees on nearby roads.',
  'Flooding elsewhere in the region has delayed deliveries.'
 ]:[
  'Heavy rainfall has disrupted transport routes.',
  'Strong winds have brought down trees on nearby roads.',
  'Flooding elsewhere in the region has delayed deliveries.'
 ]);
}
function weatherVariant(e){
 const id=e.id, animals=state.animalsOwned.filter(a=>feedChoices[a]);
 const v={title:e.t,description:e.template};
 const replace=(key,value)=>{v.description=v.description.replaceAll('{'+key+'}',value)};
 const month=state.calendar?.month??5;
 if(['weather-2026-22','weather-2026-23','weather-2026-24'].includes(id)){
  v.duration=Math.random()<.35?sameDayDelay():untilNextMonth();
 }
 if(id==='weather-2026-22'){
  v.description=seasonalWeatherCause(month)+' Several farmworkers have been delayed on their way to the farm.\n\nACTION REQUIRED: Farmworkers will be unavailable '+v.duration.label+'. You can operate machinery yourself.';
 }
 if(id==='weather-2026-23'){
  const products=weatherPick(['fertiliser','lime','seeds','fertiliser and lime','seeds and fertiliser']);
  v.title=products[0].toUpperCase()+products.slice(1)+' Shortage';
  replace('supplyStory',seasonalWeatherCause(month)+' The agricultural dealer is temporarily out of '+products+'.');
  v.description=v.description.split('\n\n')[0]+'\n\nACTION REQUIRED: Wait '+v.duration.label+' before buying '+products+' from the agricultural dealer.';
  v.restrictedProducts=products.split(' and ');
 }
 if(id==='weather-2026-24'){
  const product=weatherPick(['hay bales','straw bales','silage bales']);
  const cause=weatherPick([ 'Strong winds have damaged part of the dealer’s bale store.', 'Floodwater has entered the dealer’s storage area.', ...([11,0,1].includes(month)?['Snow and ice have made the dealer’s bale yard inaccessible.']:[]) ]);
  replace('baleStory',cause+' '+product[0].toUpperCase()+product.slice(1)+' are temporarily unavailable.');
  v.description=v.description.split('\n\n')[0]+'\n\nACTION REQUIRED: Wait '+v.duration.label+' before buying '+product+' from this dealer.';
  v.title=product[0].toUpperCase()+product.slice(1)+' Supply Disruption';v.restrictedProducts=[product];
 }
 if(id==='weather-2026-25'){
  v.description=seasonalWeatherCause(month)+' A neighbouring farmer is offering an additional £350 for help with urgent fieldwork.\n\nOPPORTUNITY: Complete the available contract nearest your farm and receive an additional £350.';
 }
 if(id==='weather-2026-26'&&animals.length){
  const animal=weatherPick(animals),food=weatherPick(feedChoices[animal]);
  const group=animal==='Chickens'?'chicken housing':animal==='Horses'?'stable':animal.toLowerCase()+' housing';
  v.title=animal+' Feed Spoilage';
  v.animalSpecies=animal;
  const story=weatherPick(['Strong winds have damaged part of the roof of the '+group+', allowing rainwater to spoil some of the feed already in the enclosure.', 'Heavy rain has entered the '+group+', spoiling some of the feed already in the enclosure.']);
  const purchase=food==='hay bale'||food==='silage bale'?'one additional '+food:'additional '+food;
  v.description=story+'\n\nACTION REQUIRED: Purchase '+purchase+' to replace the spoiled feed by the end of today.';
  v.requiredProduct=food;
 }
 if(id==='weather-2026-27'){
  const animal=weatherPick(state.animalsOwned.filter(a=>['Cattle','Pigs','Horses'].includes(a)));
  const housing=animal==='Horses'?'stable':animal.toLowerCase()+' housing';
  v.title=animal+' Bedding Damage';
  v.animalSpecies=animal;
  const story=weatherPick(['Strong winds have damaged the roof of the '+housing+', allowing rainwater to soak the straw bedding.', ...([11,0,1].includes(month)?['Heavy snow has damaged part of the '+housing+' roof. Melting snow has soaked the straw bedding.']:[])]);
  v.description=story+'\n\nACTION REQUIRED: Purchase one additional straw bale by the end of today.';
  v.requiredProduct='straw bale';
 }
 return v;
}

// Only qualifying completed repairs can produce a claim. Decide once per repair.
const INSURABLE_WEATHER_REPAIRS=new Set(['weather-2026-08','weather-2026-09','weather-2026-28']);
function queuePossibleInsuranceClaim(item){
 if(!state.calendar||!item||!INSURABLE_WEATHER_REPAIRS.has(item.eventId)||item.insuranceConsidered)return;
 item.insuranceConsidered=true;
 const roll=Math.random();
 if(roll>=0.30)return; // Most damage is not followed by an insurance message.
 const large=roll<0.05;
 const amount=large?randomFrom([600,800,1000,1200,1500,1800,2000]):randomFrom([100,200,300,400,500]);
 state.insuranceClaims.push({sourceId:item.id,due:farmMonthIndex(state.calendar)+randomFrom([1,2,3]),amount,large});
}
function availableInsuranceClaim(){
 if(!state.calendar)return null;
 const now=farmMonthIndex(state.calendar);
 return state.insuranceClaims.find(c=>!c.claimed&&c.due<=now)||null;
}
// A timed event needing a player action does not begin its countdown until the
// player has arranged the repair / carried out the action. Instant actions still finish immediately.
function completeFarmAction(item,finished){
 if(!item||item.completed)return;
 if(item.actionRequired && item.total>0 && !item.pendingOffer){
  item.actionRequired=false;
  item.started=finished?{...finished}:null;
  item.remaining=item.total;
  return;
 }
 item.completed=true;item.actionRequired=false;item.finished=finished?{...finished}:null;
 queuePossibleInsuranceClaim(item);
}
// Use event-specific instructions rather than making every timed weather condition
// require a click. All timed machinery faults need the player to arrange repairs.
function requiresActionBeforeWaiting(item){
 if(['weather-2026-22','weather-2026-23','weather-2026-24'].includes(item.eventId))return false;
 if(!item.total || item.pendingOffer || item.eventType==='info')return false;
 if(item.category===2||item.eventId?.startsWith('dealer-recall-'))return true;
 const text=(item.description||'').toLowerCase();
 return /\b(pay|purchase|buy|repair|replace|arrange|take (?:it|the|your)|transport|deliver|move|park|remove|sell|dispose|treat|isolate|clean|restock|feed|call (?:the|a)|contact (?:the|a)|hire|lease|order|collect|provide|inspect|apply|store|secure|relocate)\b/.test(text)
   && !/\b(?:no action required|no repairs required)\b/.test(text);
}
function previousWeatherEvent(id){return state.active.some(a=>a.eventId===id&&a.completed&&a.created&&state.calendar&&
  ((state.calendar.year||0)*12+state.calendar.month)-((a.created.year||0)*12+a.created.month)>=1);}
function naturalDurationSentence(text){
 return String(text||'')
  .replace(/\bfor\s+until\s+/gi,'until ')
  .replace(/\bfor\s+the\s+rest\s+of\s+today/gi,'for the rest of today')
  .replace(/\buntil\s+until\s+/gi,'until ')
  .replace(/until 12pm \(half a day\)/gi,'until midday')
  .replace(/\bin-game\s+(days?|months?)\b/gi,'$1');
}
function animalEventDescription(e,species){
 const names={Cattle:['calf','calves','cattle'],Sheep:['lamb','lambs','sheep'],Pigs:['piglet','piglets','pigs'],Goats:['kid','kids','goats'],Horses:['foal','foals','horses'],'Water Buffalo':['buffalo calf','buffalo calves','water buffalo'],Alpacas:['cria','crias','alpacas']};
 const terms=names[species]||['newborn animal','newborn animals','livestock'];
 const count=e.animalCountRange?e.animalCountRange[0]+Math.floor(Math.random()*(e.animalCountRange[1]-e.animalCountRange[0]+1)):null;
 let action=e.template;
 if(count!==null)action=action.replace(/\b(?:1|2|3) newborn animals?\b|\b(?:1|2|3) newborns?\b|\b(?:1|2|3) newborn\b|\b(?:1|2|3) young animals?\b/gi,`${count} ${count===1?terms[0]:terms[1]}`);
 else action=action.replace(/\b2 newborn animals?\b|\b2 newborns?\b/gi,`2 ${terms[1]}`).replace(/\b1 newborn animals?\b|\b1 newborns?\b|\b1 newborn\b/gi,`1 ${terms[0]}`);
 // Keep the selected livestock species visible in every player action.
 const herd={Cattle:'cattle',Sheep:'sheep',Pigs:'pigs',Goats:'goats',Horses:'horses','Water Buffalo':'water buffalo',Alpacas:'alpacas',Chickens:'chickens',Bees:'bees'}[species]||'livestock';
 const singular={Cattle:'cow',Sheep:'sheep',Pigs:'pig',Goats:'goat',Horses:'horse','Water Buffalo':'water buffalo',Alpacas:'alpaca',Chickens:'chicken',Bees:'bee'}[species]||'animal';
 const plural=herd;
 // Use livestock-specific enclosure wording, and never refer to an anonymous animal.
 action=action.replace(/\bthe youngest animal\b/gi,`the youngest ${singular}`)
  .replace(/\bthe oldest animal\b/gi,`the oldest ${singular}`)
  .replace(/\byour youngest animal\b/gi,`your youngest ${singular}`)
  .replace(/\bone animal\b/gi,`one ${singular}`)
  .replace(/\b1 adult animal\b/gi,`1 adult ${singular}`)
  .replace(/\b2 adult animals\b/gi,`2 adult ${plural}`)
  .replace(/\b(\d+) animals\b/gi,(_,n)=>`${n} ${plural}`)
  .replace(/\bnew animals\b/gi,`new ${plural}`)
  .replace(/\bany pen\b/gi,`any ${herd} enclosure`)
  .replace(/\bevery pen\b/gi,`every ${herd} enclosure`)
  .replace(/\byour largest pen\b/gi,`your largest ${herd} enclosure`)
  .replace(/\byour smallest pen\b/gi,`your smallest ${herd} enclosure`)
  .replace(/\byour fullest pen\b/gi,`your fullest ${herd} enclosure`)
  .replace(/\bsmallest pen\b/gi,`your smallest ${herd} enclosure`)
  .replace(/\bthe same pen\b/gi,`the same ${herd} enclosure`)
  .replace(/\byour largest pasture\b/gi,`your largest ${herd} pasture`)
  .replace(/\byour largest animal pen\b/gi,`your largest ${herd} enclosure`)
  .replace(/\bdifferent pens\b/gi,`different ${herd} enclosures`);
 // A general veterinary/repair/payment instruction still needs to identify its subject.
 if(!action.toLowerCase().includes(herd.toLowerCase()) && !action.toLowerCase().includes(singular.toLowerCase()) && !action.toLowerCase().includes(terms[0].toLowerCase()) && !action.toLowerCase().includes(terms[1].toLowerCase())){
   action=action.replace(/\.$/, '')+` (for your ${herd}).`;
 }
 const story=e.story||'';
 const label=e.optionalOffer?'OPTIONAL OPPORTUNITY':'ACTION REQUIRED';
 return `${story}\n\n${label}: ${action}`;
}
function animalEventSpecies(e){
 const available=e.animals?e.animals.filter(a=>state.animalsOwned.includes(a)):state.animalsOwned;
 return randomFrom(available);
}
const animalBannerTerms={
 Cattle:/\b(?:cattle|cows?|heifers?|calf|calves)\b/i,
 Sheep:/\b(?:sheep|ewes?|lambs?|rams?)\b/i,
 Pigs:/\b(?:pigs?|piglets?|sows?|boars?)\b/i,
 Chickens:/\b(?:chickens?|hens?|chicks?|roosters?)\b/i,
 Goats:/\b(?:goats?|kids?)\b/i,
 Horses:/\b(?:horses?|mares?|foals?)\b/i,
 'Water Buffalo':/\b(?:water )?buffalo\b/i,
 Bees:/\b(?:bees?|bee colonies|bee swarms)\b/i,
 Alpacas:/\b(?:alpacas?|crias?)\b/i
};
function animalBannerSpecies(event){
 // Older saved events may only have the species in their wording.
 if(Object.hasOwn(event,'animalSpecies'))return event.animalSpecies;
 const definition=events.find(e=>e.id===event.eventId);
 if(definition?.requiresMultipleAnimalTypes)return null;
 if(event.category!==3 && !['weather-2026-20','weather-2026-26','weather-2026-27'].includes(event.eventId))return null;
 if(definition?.animals?.length===1)return definition.animals[0];
 const wording=(event.title+' '+event.description).replace(/\bbuffalo (calf|calves)\b/gi,'buffalo');
 const matches=Object.keys(animalBannerTerms).filter(species=>animalBannerTerms[species].test(wording));
 return matches.length===1?matches[0]:null;
}
function mobileAnimalBannerSpecies(event){
 const definition=events.find(item=>item.id===event.eventId);
 if(definition?.requiresMultipleAnimalTypes)return null;
 if(event.category!==3)return animalBannerSpecies(event);
 if(definition?.animals?.length===1)return definition.animals[0];

 const description=String(event.description||'');
 const action=description.split(/(?:ACTION REQUIRED|OPTIONAL OPPORTUNITY|OPPORTUNITY):/i).at(-1);
 const wording=action.replace(/\bbuffalo (calf|calves)\b/gi,'buffalo');
 const matches=Object.keys(animalBannerTerms).filter(species=>animalBannerTerms[species].test(wording));
 if(matches.length===1)return matches[0];
 if(FSGFarmSetup.animalNames.includes(event.animalSpecies))return event.animalSpecies;
 const {animalSpecies, ...legacyEvent}=event;
 return animalBannerSpecies(legacyEvent);
}
function tractorModelName(tractor){
 if(!tractor.model)return '';
 return tractor.model.toLowerCase().startsWith(tractor.brand.toLowerCase()+' ')
  ? tractor.model : tractor.brand+' '+tractor.model;
}
function tractorEventVariant(event){
 if(event.c===2 && state.tractorsOwned.length){
  const reference=/\b(?:your (largest|smallest|oldest|newest) tractor|one of your tractors)\b/i;
  const match=event.template.match(reference);
  if(match){
   let candidates=state.tractorsOwned;
   const size=match[1]?.toLowerCase();
   if(size==='largest'||size==='smallest'){
    const sizes=FSGFarmSetup.tractorSizes;
    const ranks=candidates.map(tractor=>sizes.indexOf(tractor.size));
    const rank=size==='largest'?Math.max(...ranks):Math.min(...ranks);
    candidates=candidates.filter(tractor=>sizes.indexOf(tractor.size)===rank);
   }
   // My Farm records tractor size and model, but has no age or purchase date.
   const tractor=randomFrom(candidates);
   const model=tractorModelName(tractor);
   const name=model || tractor.brand+' '+tractor.size.toLowerCase()+' tractor';
   const possessive=match[0][0]===match[0][0].toUpperCase()?'Your ':'your ';
   return {...event,template:event.template.replace(reference,()=>possessive+name),namedTractor:true,machineryModel:model};
  }
 }
 if(event.recallSize){
  const tractor=randomFrom(state.tractorsOwned.filter(item=>item.size===event.recallSize));
  const template=event.template.replaceAll('{brand}',tractor.brand);
  const model=tractorModelName(tractor);
  return {...event,t:event.t.replace('{brand}',tractor.brand),machineryModel:model,template:model
   ? template.replace('Take the tractor to the dealership.',()=> 'Take your '+model+' to the dealership.')
   : template};
 }
 if(!event.brandOffers)return event;
 const installed=event.brandOffers.filter(offer=>offer.pack&&state.dealershipPacks.includes(offer.pack));
 const base=event.brandOffers.filter(offer=>!offer.pack);
 const offer=randomFrom(installed.length&&Math.random()<0.1?installed:base);
 const amount=offer.minimum+100*Math.floor(Math.random()*(1+(offer.maximum-offer.minimum)/100));
 return {...event,t:offer.brand+' Promotion',template:event.template.replaceAll('{brand}',offer.brand).replace('{machine}',offer.machine),amounts:[amount]};
}
function machineryModelVariant(event){
 const type=event.requiresMachinery;
 const model=state.machineryModels?.[type];
 if(!model)return event;
 const reference=new RegExp('your (?:largest )?'+type.toLowerCase()+'\\b','i');
 const template=event.template.replace(reference, match=>match.slice(0,5)+model);
 return {...event,template,machineryModel:model,machineryActionMigrated:true};
}
function instantiate(e){
 if(e.custom)return {
  id:`event-${Date.now()}-${++state.sequence}`,eventId:e.id,title:e.custom.title,category:e.c,
  description:e.custom.description,customAction:e.custom.action,customImage:e.custom.image,eventType:'action',completed:false,
  remaining:0,total:0,created:state.calendar?{...state.calendar}:null,finished:null
 };
 e=FSGFarmSetup.neighbourEventVariant(e,state,randomFrom);
 e=machineryModelVariant(tractorEventVariant(e));const crop=e.c===1?cropEventDescription(e):null;const amount=e.amounts?randomFrom(e.amounts):null;const animal=e.id==='weather-2026-20'?randomFrom(state.animalsOwned):null;const variant=e.weatherAddition?weatherVariant(e):null;const dur=isPendingOffer(e)?null:variant?.duration??durationFor(e);const species=e.c===3?animalEventSpecies(e):null;const claim=e.id==='weather-2026-29'?availableInsuranceClaim():null;const description=crop?crop.description:(e.c===3?animalEventDescription(e,species):(claim?(claim.large?'Following a further inspection of the recent weather damage, your insurer has identified additional damage and approved a higher settlement than originally anticipated.':'Your insurer has completed its assessment of the recent weather damage and approved a partial settlement towards the repair costs.')+'\n\nGOOD NEWS: Your farm has received £'+claim.amount.toLocaleString('en-GB')+'.':(variant?.description||e.template))).replace('{animal}',animal?animal.toLowerCase():'livestock');if(claim)claim.claimed=true;return {id:`event-${Date.now()}-${++state.sequence}`,eventId:e.id,machineryModel:e.machineryModel,machineryActionMigrated:e.namedTractor||e.machineryActionMigrated||undefined,title:claim?'Insurance Claim Successful':variant?.title||e.t,category:e.c,photo:e.p,animalSpecies:e.requiresMultipleAnimalTypes?null:(species||variant?.animalSpecies||animal||null),description:naturalDurationSentence(description.replace('{duration}',dur?.label||'').replace('{amount}',amount===null?'':amount.toLocaleString('en-GB'))),duration:crop?crop.duration:dur,eventType:e.eventType||null,pendingOffer:isPendingOffer(e),completed:false,remaining:(crop?crop.duration:dur)?.total||0,total:(crop?crop.duration:dur)?.total||0,created:state.calendar?{...state.calendar}:null,finished:null,restrictedProducts:variant?.restrictedProducts||[],requiredProduct:variant?.requiredProduct||null};}

// FS25 standard seasonal-growth calendar (month indices, Jan=0).
// Approximate planting and harvest windows: use the active crop selections rather
// than guessing a particular field's actual growth stage. Grass/perennials remain
// eligible for general soil events, not annual crop germination or disease events.
const cropCalendar={
 'Wheat':{s:[8,9],h:[6,7]},'Barley':{s:[8,9],h:[5,6]},'Oats':{s:[2,3],h:[6,7]},
 'Canola':{s:[7,8],h:[5,6]},'Soybeans':{s:[3,4],h:[9,10]},
 'Corn':{s:[3,4],h:[9,10]},'Sorghum':{s:[3,4],h:[7,8]},
 'Sunflowers':{s:[2,3],h:[9,10]},'Potatoes':{s:[2,3],h:[7,8]},
 'Sugar Beet':{s:[2,3],h:[9,10]},'Cotton':{s:[1,2],h:[9,10]},
 'Rice':{s:[3,4],h:[7,8]},'Long Grain Rice':{s:[3,4],h:[7,8]},
 'Grapes':{s:[2,3,4],h:[8,9]},
 'Olives':{s:[2,3,4],h:[9]},
 'Sugarcane':{s:[2,3],h:[9,10]},
 'Poplar':{s:[2,3,4,5,6,7],h:[0,1,2,3,4,5,6,7,8,9,10,11]},
 'Grass':{s:[2,3,4,5,6,7,8,9,10],h:[0,1,2,3,4,5,6,7,8,9,10,11]},
 'Onions':{s:[2,3],h:[7,8]},
 'Coffee':{s:[8,9,10],h:[4,5,6,7]},
 'Bananas':{s:[0,1,2,3,4,5,6,7,8,9,10,11],h:[0,1,2,3,4,5,6,7,8,9,10,11]}
};
function monthsBetween(start,end){const a=[];for(let m=start;;m=(m+1)%12){a.push(m);if(m===end||a.length>=12)break;}return a;}
function cropStageMatches(crop,stage,month){
 const cal=cropCalendar[crop];if(!cal)return stage==='general'||stage==='stored';
 if(stage==='general'||stage==='stored')return true;
 if(stage==='sowing')return cal.s.includes(month);
 if(stage==='early')return cal.s.some(m=>[m,(m+1)%12].includes(month));
 if(stage==='fieldwork')return true;
 if(stage==='growth')return cal.s.some(m=>monthsBetween(m,cal.h[0]).includes(month))&&!cal.h.includes(month);
 return true;
}
function cropEventEligible(e){
 if(e.c===6 && e.crops)return e.crops.some(crop=>state.cropsOwned.includes(crop));
 if(e.c!==1)return true;
 const owned=state.cropsOwned.filter(c=>!e.crops||e.crops.includes(c));
 if(!owned.length)return false;
 if(!state.calendar)return ['general','stored'].includes(e.cropStage);
 return owned.some(c=>cropStageMatches(c,e.cropStage,state.calendar.month));
}
function cropEventDescription(e){
 const field=randomFrom(['smallest','largest']);
 const width=e.widths?randomFrom(e.widths):null;
 const amount=e.amounts?randomFrom(e.amounts):null;
 const duration=e.duration?durationFor(e):null;
 const action=e.instruction.replace('{field}',field)
  .replace('{width}',width===null?'':String(width))
  .replace('{money}',amount===null?'':money(amount))
  .replace('{duration}',duration?.label||'1 day');
 const label=e.eventType==='info'?'GOOD NEWS':e.cropStage==='stored'?'OPPORTUNITY':'ACTION REQUIRED';
 return {description:e.story+'\n\n'+label+': '+action,duration};
}
function markSeen(e){if(!state.tracking||!state.calendar)return;const key=`${state.calendar.year||0}-${state.calendar.month}`;if(!key)return;const a=state.monthSeen[key]||[];if(!a.includes(e.id))a.push(e.id);state.monthSeen[key]=a;}
// A repeat is a repeat even if the product, deadline or wording changes.
// Three full intervening months: January incident can return from May onward.
function weatherCooldownFamily(e){
 if(e.c!==0)return null;
 if(['weather-2026-23','weather-2026-24'].includes(e.id))return 'dealer-supply';
 if(['weather-2026-26','weather-2026-27'].includes(e.id))return 'livestock-housing';
 return e.id;
}
function farmMonthIndex(c){return (Number(c?.year)||0)*12+Number(c?.month||0)}
function weatherCoolingDown(e){
 if(e.c!==0||e.followUp||!state.calendar)return false;
 const family=weatherCooldownFamily(e), now=farmMonthIndex(state.calendar);
 return state.weatherHistory.some(h=>h.family===family&&now-h.month>=0&&now-h.month<4);
}
function recordWeatherIncident(e){
 if(e.custom||e.c!==0||!state.calendar)return;
 const now=farmMonthIndex(state.calendar);
 state.weatherHistory.push({family:weatherCooldownFamily(e),month:now,id:e.id});
 state.weatherHistory=state.weatherHistory.filter(h=>now-h.month<24).slice(-200);
}
function matchesOwnedMachinery(event){
 return !state.filterMachinery || !event.requiresMachinery || state.machineryOwned.includes(event.requiresMachinery);
}
function eligible(){
 const custom=state.eventPool==='built-in'?[]:state.customEvents
  .filter(event=>event.enabled&&(state.eventPool==='custom'||state.selected.includes(event.category))&&
   (!state.tracking||!state.active.some(active=>!active.completed&&active.eventId===event.id)))
  .map(event=>({id:event.id,c:event.category,custom:event}));
 if(state.eventPool==='custom')return custom;
 return [...events.filter(e=>FSGFarmSetup.neighbourEventEligible(e,state)&&matchesOwnedMachinery(e)&&(!e.recallSize||state.tractorsOwned.some(tractor=>tractor.size===e.recallSize))&&!weatherCoolingDown(e)&&(!e.seasonMonths||!state.calendar||e.seasonMonths.includes(state.calendar.month))&&(!e.requiresStrawCompatibleAnimals||state.animalsOwned.some(a=>['Cattle','Pigs','Horses'].includes(a)))&&state.selected.includes(e.c)&&(e.c!==1||state.cropsOwned.length>0)&&(e.c!==3||state.animalsOwned.length>0)&&(!e.requiresAnimals||state.animalsOwned.length>=e.requiresAnimals)&&(!e.requiresMultipleAnimalTypes||state.animalsOwned.filter(a=>(e.animals||[]).includes(a)).length>=2)&&(!e.followUp||(e.id==='weather-2026-28'?previousWeatherEvent('weather-2026-03'):!!availableInsuranceClaim()))&&(!e.animals||e.animals.some(a=>state.animalsOwned.includes(a==='Cows'?'Cattle':a)))&&cropEventEligible(e)&&(!state.tracking||!state.active.some(a=>!a.completed&&a.eventId===e.id))),...custom];
}
function chooseUnique(pool,used){const a=pool.filter(e=>!used.includes(e.id));return a.length?randomFrom(a):null}
function drawCats(){
 $('all').textContent=state.selected.length===cats.length?'✕ Deselect All':'✓ Select All';
 $('categories').hidden=!state.categoriesOpen;
 $('categoryHeading').hidden=!state.categoriesOpen;
 $('all').hidden=!state.categoriesOpen;
 $('hideCats').setAttribute('aria-expanded',String(state.categoriesOpen));
 $('hideCats').textContent=state.categoriesOpen?'Hide Categories ▴':'Show Categories ▾';
 $('categories').replaceChildren();
 cats.forEach((c,i)=>{
   const wrap=document.createElement('div');wrap.className='category-wrap';
   const b=document.createElement('button');b.className='category';b.type='button';
   b.setAttribute('aria-pressed',String(state.selected.includes(i)));
   b.innerHTML=`<span class="tick">✓</span><img src="images/${categorySlugs[i]}/cat-${i}.webp" alt=""><span class="name">${c}</span>`;
   b.onclick=()=>{if(state.selected.includes(i)){state.selected=state.selected.filter(x=>x!==i)}else state.selected.push(i);persist();drawCats();renderSchedule()};
   wrap.append(b);
   $('categories').append(wrap);
 });
}
function showEvent(v, allowPortrait=true){if(!v)return;state.current=v;renderThumbnails();$('cat').textContent=cats[v.category].toUpperCase();$('title').textContent=v.title;const modelLabel=$('event-machinery-model');
 const definition=events.find(event=>event.id===v.eventId);
 const savedModels=[state.machineryModels?.[definition?.requiresMachinery]];
 if(v.category===2&&!definition?.requiresMachinery || definition?.recallSize){
  savedModels.push(...state.tractorsOwned.map(tractorModelName));
 }
 const model=v.machineryModel ?? savedModels.filter(Boolean).sort((a,b)=>b.length-a.length).find(name=>
  v.description.toLowerCase().includes(('your '+name.toLowerCase()+' ')) ||
  v.description.toLowerCase().includes(("your "+name.toLowerCase()+"'"))
 ) ?? '';
 modelLabel.textContent=model;
 modelLabel.hidden=!model;
 const fullDescription=v.customAction?v.description:displayEventDescription(v);
 const actionMatch=v.customAction?null:/\b(ACTION REQUIRED|OPPORTUNITY|GOOD NEWS)\s*:\s*/i.exec(fullDescription);
 const actionKind=v.customAction?'ACTION REQUIRED':actionMatch?actionMatch[1].toUpperCase():'';
 const actionDescription=actionMatch?fullDescription.slice(0,actionMatch.index).trim():fullDescription.trim();
 const actionBody=v.customAction|| (actionMatch?fullDescription.slice(actionMatch.index+actionMatch[0].length).trim():'');
 $('desc').textContent=actionDescription;$('desc').style.whiteSpace='pre-line';
 $('eventActionText').textContent=actionBody;
 $('eventAction').dataset.actionKind=actionKind;
 $('eventAction').classList.toggle('has-action-text',Boolean(actionKind));
 // Select artwork from the same event and category sources on both layouts.
 const photo=$('photo');
 const phone=!!mobileTools&&mobilePlay.matches;
 const customPortrait={
  'book-02-052':'images/machinery/puncture-portrait.webp',
  'book-09-276':'images/mobile/community/harvest-supper-portrait.webp?v=5',
  'book-09-276':'images/mobile/community/harvest-supper-portrait.webp?v=5',
  'book-02-054':'images/mobile/machinery/overheating-portrait.webp?v=5'
 }[v.eventId];
 const portrait=Boolean(allowPortrait&&phone&&customPortrait);
 photo.classList.toggle('event-portrait',portrait);
 photo.classList.toggle('custom-event-art',Boolean(v.customAction));
 photo.alt=v.title+' farming scene';
 if(portrait){
  photo.onerror=()=>showEvent(v,false);
  photo.src=customPortrait;
  renderBannerCompletion();
  return;
 }
 if(v.customAction){
  photo.onerror=phone?()=>{photo.onerror=null;photo.src='images/'+FSGFarmSetup.eventImage(v.category,v.customImage);}:null;
  photo.src='images/'+FSGFarmSetup.eventImage(v.category,v.customImage,phone);
  renderBannerCompletion();
  return;
 }
 const folder='images/'+categorySlugs[v.category]+'/';
 const fallback=folder+'event-'+v.category+'.webp';
 const slug=String(v.title||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 let bannerPath;
 let secondaryPath;
 // Machinery-specific scenes, with a small pool of appropriate alternatives.
 // Choose per generated event so reopening the same event doesn't shuffle its image.
 const machineryPhotos={
  'book-02-047':['puncture','workshop'],
  'book-02-048':['engine','workshop'],
  'book-02-049':['workshop','engine'],
  'book-02-050':['workshop','engine'],
  'book-02-051':['engine','workshop'],
  'book-02-052':['puncture'],
  'book-02-053':['engine','workshop'],
  'book-09-276':'images/mobile/community/harvest-supper-portrait.webp?v=5',
  'book-09-276':'images/mobile/community/harvest-supper-portrait.webp?v=5',
  'book-02-054':['engine'],
  'book-02-055':['harvester'],
  'book-02-056':['seeder'],
  'book-02-057':['baler'],
  'book-02-058':['seeder','workshop'],
  'book-02-059':['workshop'],
  'book-02-060':['trailer'],
  'book-02-061':['seeder'],
  'book-02-062':['seeder'],
  'book-02-063':['workshop','engine'],
  'book-02-064':['engine','workshop'],
  'book-02-065':['engine'],
  'book-02-066':['engine','workshop'],
  'book-02-067':['workshop','engine'],
  'book-02-068':['workshop','engine'],
  'book-02-069':['workshop','engine'],
  'book-02-070':['engine','workshop']
 };
 const cropPhotos={
  'book-01-023':'02-crop-spraying.webp',
  'book-01-024':'02-crop-spraying.webp',
  'book-01-025':'02-crop-spraying.webp',
  'book-01-026':'02-crop-spraying.webp',
  'book-01-027':'01-crops-fields-universal.webp',
  'book-01-028':'02-crop-spraying.webp',
  'book-01-029':'05-field-cultivation.webp',
  'book-01-030':'02-crop-spraying.webp',
  'book-01-031':'05-field-cultivation.webp',
  'book-01-032':'02-crop-spraying.webp',
  'book-01-033':'05-field-cultivation.webp',
  'book-01-034':'02-crop-spraying.webp',
  'book-01-035':'02-crop-spraying.webp',
  'book-01-036':'02-crop-spraying.webp',
  'book-01-037':'05-field-cultivation.webp',
  'book-01-038':'04-ploughing.webp',
  'book-01-039':'07-waterlogged-field.webp',
  'book-01-040':'01-crops-fields-universal.webp',
  'book-01-041':'05-field-cultivation.webp',
  'book-01-042':'08-muddy-field-cultivation.webp',
  'book-01-043':'05-field-cultivation.webp',
  'book-01-044':'05-field-cultivation.webp',
  'book-01-045':'03-fertiliser-spreading.webp',
  'book-01-046':'08-muddy-field-cultivation.webp',
  'crops-2026-25':'06-harvesting-grain-trailer.webp',
  'crops-2026-26':'03-fertiliser-spreading.webp',
  'crops-2026-27':'01-crops-fields-universal.webp',
  'crops-2026-28':'06-harvesting-grain-trailer.webp'
 };
 const bannerSpecies=phone?mobileAnimalBannerSpecies(v):animalBannerSpecies(v);
 if(FSGFarmSetup.animalNames.includes(bannerSpecies)){
  bannerPath='images/animals/'+bannerSpecies.toLowerCase().replaceAll(' ','-')+'.webp';
 }else if(phone&&v.category===3&&definition?.requiresMultipleAnimalTypes){
  bannerPath='images/animals/category-3.webp';
 }else if(v.eventId==='book-06-200'){
  bannerPath='images/contracts-neighbours/wheat-contract.webp';
 }else if(v.eventId==='book-02-057'){
  bannerPath='images/machinery/baler-breakdown.webp';
 }else if(v.category===7){
  const banner=events.find(e=>e.id===v.eventId)?.p||v.photo;
  bannerPath=banner&&banner!=='category-7'?folder+banner+'.webp':fallback;
 }else if([3,4,5,6].includes(v.category)){
  const specificBanners={
   'feed-bale-store':[96,97,115,116],
   'supplier-delivery':[104,107,109],
   'grain-silo':[111,112,118],
   'farm-repairs':[121,126,131],
   'farm-accounts':[125,138],
   'farm-income':[141],
   'neighbour-bales':[192,193,194],
   'crop-delivery':[201,202,203,204,205,206,207],
   'merchant-haulage':[208,209,210,211,212,213,214,215]
  };
  const bookNumber=Number(/^book-0[456]-(\d+)$/.exec(v.eventId)?.[1]);
  const banner=Object.keys(specificBanners).find(key=>specificBanners[key].includes(bookNumber));
  if(v.category===4&&banner)secondaryPath='images/'+banner+'.webp';
  bannerPath=banner?folder+banner+'.webp':fallback;
 }else if(v.category===1 && cropPhotos[v.eventId]){
  bannerPath=folder+cropPhotos[v.eventId];
 }else if(v.category===2 && machineryPhotos[v.eventId]){
  const options=machineryPhotos[v.eventId];
  const stableKey=String(v.id)+'|'+String(v.month||state.calendar?.month||'')+'|'+String(v.year||state.calendar?.year||'');
  let hash=0;for(let i=0;i<stableKey.length;i++)hash=((hash*31)+stableKey.charCodeAt(i))|0;
  bannerPath=folder+'machinery-'+options[(hash>>>0)%options.length]+'.webp';
 }else{
  bannerPath=folder+slug+'.webp';
 }
 const dedicatedImage=dedicatedEventImages[v.eventId];
 const paths=[...new Set([dedicatedImage&&'images/'+dedicatedImage,bannerPath,secondaryPath,fallback,phone?'images/rain-tractor.webp':null].filter(Boolean))];
 const sources=paths.flatMap(path=>{
  const relative=path.slice('images/'.length);
  return phone&&mobileEventImages.has(relative)?['images/mobile/'+relative+(relative.startsWith('animals/')?'?v=animal-match-1':'?v=5'),path]:[path];
 });
 function loadNextPhoto(){
  const next=sources.shift();
  photo.onerror=sources.length?loadNextPhoto:null;
  photo.src=next;
 }
 loadNextPhoto();
 renderBannerCompletion();}
function findTracked(event){return event&&state.active.find(item=>eventKey(item)===eventKey(event))}
function completeAction(event){
 const item=findTracked(event);
 if(!item||(!item.actionRequired&&!item.earlyChoice)||item.completed)return;
 completeFarmAction(item,state.calendar);
 persist();renderTracker();renderBannerCompletion();syncCleanLayout();
}
function renderBannerCompletion(){
 const completeButton=$('bannerComplete');
 const box=$('eventAction');
 const heading=$('eventActionHeading');
 const hint=$('eventActionHint');
 const item=findTracked(state.current);
 const phone=!!mobileTools&&mobilePlay.matches;
 const manualCard=phone&&state.current&&!item&&!state.tracking&&state.current.eventType!=='info';
 const completed=(!!item?.completed&&item.eventType!=='info')||!!(manualCard&&state.current.completed);
 const hasAction=$('eventAction').classList.contains('has-action-text');
 // Information-only events are automatically completed; show their status clearly.
 const informational=state.current?.eventType==='info';
 const canComplete=!!(item&&!item.completed&&(item.actionRequired||item.earlyChoice));
 const inProgress=!!(item&&!item.completed&&!canComplete);
 const manualComplete=manualCard&&!state.current.completed;
 completeButton.hidden=!(canComplete||manualComplete);
 completeButton.textContent=item?.pendingOffer?'Apply Offer When Used':item?.actionRequired&&item.total>0?'Confirm Action':phone?'Complete':'Mark as Completed';
 completeButton.onclick=(canComplete||manualComplete)?()=>{
  if(canComplete)completeAction(item);
  else {
   completeManualMobileAction(state.current);
   persist();
   renderBannerCompletion();
  }
  if(phone)advanceMobileCard();
 }:null;
 renderMobileProgress();
 renderMobileChecklist();
 renderCalendarPrompt();
 box.hidden=!(canComplete||completed||inProgress||hasAction);
 box.classList.toggle('is-completed',completed);
 box.classList.toggle('is-in-progress',inProgress);
 heading.textContent=completed?'✓ COMPLETED':inProgress?'IN PROGRESS':box.dataset.actionKind==='OPPORTUNITY'?'OPPORTUNITY':box.dataset.actionKind==='GOOD NEWS'||informational?'GOOD NEWS':item?.pendingOffer?'OFFER AVAILABLE':canComplete?'ACTION REQUIRED':'EVENT INSTRUCTIONS';
 hint.textContent=completed?'':inProgress?'Waiting for completion':'';
 if(!hasAction) $('eventActionText').textContent='';
}
function displayDuration(days){
 const dpm=state.calendar?.daysPerMonth||3;
 if(days===.5)return 'Half a day';
  const n=Math.ceil(days);return `${n} day${n===1?'':'s'}`;
}
function formatAreaText(str){
 return String(str||'').replace(/\{area10\}/g,state.areaUnit==='hectares'?'4.05 hectares':'10 acres');
}
function displayEventDescription(item){
 if(!item)return '';
 if(item.customAction)return item.description+'\n\nACTION REQUIRED: '+item.customAction;
 const description=item.eventId?.startsWith('dealer-recall-')
  ? item.description.replace('issued a fictional recall','issued a recall')
  : item.description;
 const duration=item.duration;
 if(!duration)return currencyText(formatAreaText(naturalDurationSentence(description)));
 const label=(duration.label==='until 12pm (half a day)'?'until midday':duration.label)|| (duration.unit==='months'?`${duration.amount} month${duration.amount===1?'':'s'}`:displayDuration(duration.amount));
 return currencyText(formatAreaText(naturalDurationSentence(description.replace(duration.label,label))));
}
function browsableEvents(){
 const eventsById=new Map();
 for(const event of [...state.periodEvents,...requiredFarmActions(),state.current]){
  if(event&&!eventsById.has(eventKey(event)))eventsById.set(eventKey(event),event);
 }
 return [...eventsById.values()];
}
function renderThumbnails(){
 const list=browsableEvents();
 $('event').hidden=!state.current;
 $('carouselControls').hidden=list.length<2;
 const index=Math.max(0,list.findIndex(event=>state.current&&eventKey(event)===eventKey(state.current)));
 $('eventPosition').textContent=`Event ${index+1} of ${list.length}`;
}
function renderMobileProgress(){
 const progress=$('mobileProgress');
 if(!progress)return;
 const list=browsableEvents();
 progress.hidden=list.length===0;
 if(!list.length)return;
 const handled=list.filter(isMobileEventHandled).length;
 $('mobileProgressBar').max=list.length;
 $('mobileProgressBar').value=handled;
 $('mobileProgressLabel').textContent=handled+' of '+list.length+' handled';
}
function completeManualMobileAction(item){
 const key=eventKey(item);
 item.completed=true;
 if(state.current&&eventKey(state.current)===key)state.current.completed=true;
 for(const event of state.periodEvents){
  if(eventKey(event)===key)event.completed=true;
 }
}
function completeRequiredFarmActions(){
 requiredFarmActions().forEach(item=>completeFarmAction(item,state.calendar));
 persist();
 renderTracker();
}
function renderMobileChecklist(){
 const pending=$('mobilePending');
 if(!pending||!mobilePlay.matches)return;

 const manual=!state.tracking;
 const actions=manual
  ? browsableEvents().filter(item=>!isMobileEventHandled(item))
  : requiredFarmActions();
 const ongoing=state.active.filter(item=>!item.completed&&!item.actionRequired);
 const focused=document.activeElement;
 const focusedAction=focused?.dataset.mobileAction;
 const focusInsidePending=pending.contains(focused);

 pending.hidden=!actions.length;
 $('mobileOngoing').hidden=!ongoing.length;
 $('mobilePendingLabel').textContent='Actions to complete ('+actions.length+')';
 $('mobileOngoingLabel').textContent='In progress ('+ongoing.length+')';

 const actionRows=actions.map(item=>{
  const row=document.createElement('div');
  row.className='mobile-checklist-row';
  const title=document.createElement('strong');
  title.textContent=item.title;
  const button=document.createElement('button');
  button.type='button';
  button.className='action-done';
  button.dataset.mobileAction=eventKey(item);
  button.textContent='Complete';
  button.setAttribute('aria-label','Complete '+item.title);
  button.onclick=()=>{
   if(manual){
    completeManualMobileAction(item);
    persist();
    renderBannerCompletion();
   }else completeAction(item);
  };
  row.append(title,button);
  return row;
 });
 $('mobilePendingItems').replaceChildren(...actionRows);
 $('mobileOngoingItems').replaceChildren(...ongoing.map(item=>{
  const row=document.createElement('div');
  row.className='mobile-checklist-row';
  const title=document.createElement('strong');
  title.textContent=item.title;
  const remaining=document.createElement('small');
  if(item.duration?.unit==='months'){
   const monthsLeft=Math.ceil(item.remaining/(state.calendar?.daysPerMonth||3));
   remaining.textContent=monthsLeft+' month'+(monthsLeft===1?'':'s')+' remaining';
  }else remaining.textContent=displayDuration(item.remaining)+' remaining';
  row.append(title,remaining);
  return row;
 }));
 const all=$('mobileCompleteAll');
 all.hidden=actions.length<2;
 all.onclick=()=>{
  if(manual){
   actions.forEach(completeManualMobileAction);
   persist();
   renderBannerCompletion();
  }else completeRequiredFarmActions();
 };
 if(focusInsidePending){
  if(!actions.length)($('mobileOngoing').hidden?$('generate'):$('mobileOngoingLabel')).focus({preventScroll:true});
  else if(focusedAction){
   const buttons=actionRows.map(row=>row.lastElementChild);
   (buttons.find(button=>button.dataset.mobileAction===focusedAction)||buttons[0]).focus({preventScroll:true});
  }
 }
}
function isMobileEventHandled(event){
 if(event.eventType==='info')return true;
 const item=findTracked(event);
 return item?item.completed||(!item.actionRequired&&!item.earlyChoice):event.completed;
}
function focusMobileEvent(){
 $('title').tabIndex=-1;
 $('title').focus({preventScroll:true});
 $('event').scrollIntoView({behavior:'instant',block:'start'});
}
function advanceMobileCard(){
 const list=browsableEvents();
 const index=list.findIndex(event=>eventKey(event)===eventKey(state.current));
 const next=[...list.slice(index+1),...list.slice(0,index)].find(event=>!isMobileEventHandled(event));
 if(next){
  showEvent(next);
  persist();
 }
 focusMobileEvent();
}
function shiftEvent(direction){
 const list=browsableEvents();
 if(list.length<2)return;
 const current=list.findIndex(event=>state.current&&eventKey(event)===eventKey(state.current));
 const next=current<0?(direction>0?0:list.length-1):(current+direction+list.length)%list.length;
 showEvent(list[next]);
 persist();
}
$('eventPrev').onclick=()=>shiftEvent(-1);$('eventNext').onclick=()=>shiftEvent(1);

// Phone swipe navigation: only the event photograph is swipeable.
// Uses the existing Previous/Next logic, preserving completion and farm progress.
{
 const photo=$('photo');
 let startX=0,startY=0,trackingSwipe=false;
 photo.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){trackingSwipe=false;return;}
  startX=e.touches[0].clientX;startY=e.touches[0].clientY;trackingSwipe=true;
 },{passive:true});
 photo.addEventListener('touchend',e=>{
  if(!trackingSwipe||!e.changedTouches.length)return;
  trackingSwipe=false;
  const dx=e.changedTouches[0].clientX-startX;
  const dy=e.changedTouches[0].clientY-startY;
  // Ignore taps and vertical page scrolling.
  if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.4)return;
  shiftEvent(dx<0?1:-1);
 },{passive:true});
 photo.addEventListener('touchcancel',()=>{trackingSwipe=false;},{passive:true});
}

function autoTrack(v){if(!state.tracking||!state.calendar)return;const copy={...v,created:v.created||{...state.calendar}};
// Immediate events have no ongoing duration and go straight into history.
if(copy.eventType==='info'){copy.actionRequired=false;copy.completed=true;copy.finished=state.calendar?{...state.calendar}:null;}else if(!copy.total || requiresActionBeforeWaiting(copy)){copy.actionRequired=true;copy.completed=false;}
if(copy.pendingOffer){copy.actionRequired=true;copy.completed=false;}
if(copy.eventType==='choice')copy.earlyChoice=true;
state.active.push(copy);}
// Weather compatibility: one prevailing weather pattern per generated month.
// Compatible conditions (e.g. frost + severe cold, rain + wind) may coexist.
const weatherFamilies={
 '01':'wet','02':'wet','03':'wet','04':'wet','05':'wet','06':'wet',
 '07':'wind','08':'storm','09':'storm','10':'storm','11':'storm',
 '12':'dry','13':'heat','14':'dry','15':'cold','16':'cold',
 '17':'dry','18':'mild','19':'dry','20':'cold','21':'cold'
};
function weatherFamily(e){const id=(e.eventId||e.id||'').match(/^weather-2026-(\d{2})$/);return id?weatherFamilies[id[1]]||null:null;}
function weatherCompatible(a,b){
 const x=weatherFamily(a),y=weatherFamily(b);
 if(!x||!y)return true;
 // Avoid two separate events describing the same weather situation.
 if(x===y)return x==='cold' && new Set([a.id,b.id]).size===2 &&
   ((/weather-2026-(15|16)$/.test(a.id)&&/weather-2026-(20|21)$/.test(b.id))||
    (/weather-2026-(15|16)$/.test(b.id)&&/weather-2026-(20|21)$/.test(a.id)));
 const incompatible={
   wet:['cold','heat','dry'],cold:['wet','heat','dry','mild'],
   heat:['wet','cold'],dry:['wet','cold'],mild:['cold']
 };
 return !(incompatible[x]||[]).includes(y)&&!(incompatible[y]||[]).includes(x);
}
function compatibleWithBatch(e,chosen){
 if(e.custom||e.c!==0)return true;
 const weather=chosen.filter(x=>!x.custom&&x.c===0);
 return (weather.length<2 || (state.selected.length===1&&state.selected[0]===0)) && weather.every(x=>weatherCompatible(x,e)) &&
  !chosen.some(x=>(e.weatherAddition==='dealer'&&x.weatherAddition==='dealer')||(e.weatherAddition==='livestock'&&x.weatherAddition==='livestock')||((e.weatherAddition==='dealer'&&x.weatherAddition==='livestock')||(e.weatherAddition==='livestock'&&x.weatherAddition==='dealer'))) &&
  (!e.conflictGroup||!chosen.some(x=>x.conflictGroup===e.conflictGroup));
}
function reportNoEvents(message){
 if(state.tracking&&state.calendar){
  $('status').textContent='';
  showCalendarPrompt('no-events',message+' You can continue to the next date.');
 }else $('status').textContent=message;
}
function generate(){
 const scheduled=state.tracking&&state.calendar&&state.frequency!=='manual';
 if(scheduled&&!dueForPeriod()){$('status').textContent='No events due this month. Advance your farm calendar.';return;}
 const period=scheduled?`${state.frequency}:${periodId()}`:null;
 if(state.tracking&&state.calendar&&state.monthGenerated[monthKey()]){
   $('status').textContent='All events for this scheduled period have already been generated. Use the arrows to view them.';return;
 }
 const count=state.minEvents+Math.floor(Math.random()*(state.maxEvents-state.minEvents+1));
  if(count===0){calendarPromptType=null;state.current=null;state.periodEvents=[];if(scheduled)state.periodKey=period;if(state.tracking&&state.calendar)state.monthGenerated[monthKey()]=true;persist();renderTracker();renderSchedule();syncCleanLayout();$('status').textContent='A quiet period on the farm — no random events this time.';return true;}
 const pool=eligible();
 if(state.eventPool==='custom'&&!pool.length){
  reportNoEvents(state.customEvents.some(event=>event.enabled)
   ? 'Your enabled custom events already have actions waiting to be completed.'
   : 'There are no enabled custom events. Create or enable one in My Farm.');
  return;
 }
 const seen=state.tracking&&state.calendar?(state.monthSeen[`${state.calendar.year||0}-${state.calendar.month}`]||[]):[];
 // Monthly uniqueness applies within the current month, including events already generated.
 // An existing batch is never extended by another click in the same scheduled period.
 const chosen=[];
 for(let i=0;i<count;i++){
   const hasNamedDealerEvent=chosen.some(e=>e.recallSize||e.brandOffers);
   const candidates=pool.filter(e=>
     (!(e.recallSize||e.brandOffers)||!hasNamedDealerEvent)&&
     (!e.conflictGroup||!chosen.some(c=>c.conflictGroup===e.conflictGroup))&&
     !(e.c===0&&!e.custom&&chosen.some(c=>c.c===0&&!c.custom&&weatherCooldownFamily(c)===weatherCooldownFamily(e)))&&
     compatibleWithBatch(e,chosen));
   // Prefer a variety of event categories. Do not fill the month with weather.
   const unrepresented=candidates.filter(e=>!chosen.some(c=>c.c===e.c));
   const preferred=unrepresented.length?unrepresented:candidates;
   const next=chooseUnique(preferred,[...seen,...chosen.map(e=>e.id)]);
   if(!next)break;
   chosen.push(next);
 }
 if(!chosen.length){reportNoEvents('No new events match this farm and the selected categories.');return;}
 calendarPromptType=null;
 state.periodEvents=chosen.map(e=>{markSeen(e);recordWeatherIncident(e);if(!state.tracking||!state.calendar)state.used.push(e.id);const v=instantiate(e);autoTrack(v);return v});
 if(scheduled)state.periodKey=period;
 if(state.tracking&&state.calendar)state.monthGenerated[monthKey()]=true;
 showEvent(state.periodEvents[0]);if(state.periodEvents.some(e=>!e.total)&&state.tracking){ongoingOpen=true;state.ongoingOpen=true;}persist();renderTracker();renderSchedule();syncCleanLayout();
 $('status').textContent=state.periodEvents.length<count?`${state.periodEvents.length} of ${count} events generated: only ${state.periodEvents.length} different eligible events remain this month. Select more categories or advance the calendar.`:`${state.periodEvents.length} different event${state.periodEvents.length===1?'':'s'} generated together. Use Previous and Next to see each one. Farm date unchanged.`;
 return true;
}
$('generate').onclick=()=>{
 const previous=state.current;
 mainGoldAction();
 if(mobileTools&&mobilePlay.matches&&state.current&&state.current!==previous)focusMobileEvent();
};$('sticky').onclick=()=>{mainGoldAction();$('event').scrollIntoView({behavior:'smooth',block:'center'})};
$('hideCats').onclick=()=>{state.categoriesOpen=!state.categoriesOpen;persist();drawCats()};
$('all').onclick=()=>{state.selected=state.selected.length===cats.length?[]:cats.map((_,i)=>i);persist();drawCats();renderSchedule()};
function fillSelect(id,opts){const el=$(id);el.replaceChildren();opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o)})}
fillSelect('startMonth',months.map((m,i)=>[i,m]));
function refreshDays(){const n=Number($('daysPerMonth').value)||3;$('daysPerMonthValue').textContent=String(n);const old=Number($('startDay').value)||1;fillSelect('startDay',Array.from({length:n},(_,i)=>[i+1,'Day '+(i+1)]));$('startDay').value=String(Math.min(n,old))}
$('daysPerMonth').oninput=refreshDays;
$('daysMinus').onclick=()=>{$('daysPerMonth').value=String(Math.max(1,Number($('daysPerMonth').value)-1));refreshDays()};
$('daysPlus').onclick=()=>{$('daysPerMonth').value=String(Math.min(28,Number($('daysPerMonth').value)+1));refreshDays()};
function openSettings(){const c=state.calendar||{month:2,day:1,daysPerMonth:3};$('startMonth').value=String(c.month);$('daysPerMonth').value=String(c.daysPerMonth);refreshDays();$('startDay').value=String(c.day);$('calendarSettings').hidden=false}
$('calendarEdit').onclick=openSettings;$('calendarCancel').onclick=()=>{if(state.calendar)$('calendarSettings').hidden=true};
$('calendarSave').onclick=()=>{
 const prev=state.calendar;
 const next={month:Number($('startMonth').value),day:Number($('startDay').value),daysPerMonth:Number($('daysPerMonth').value),year:prev?.year||0};
 next.day=Math.max(1,Math.min(next.day,next.daysPerMonth));
 const sameDate=prev&&prev.month===next.month&&prev.day===next.day;
 state.calendar=next;
 calendarPromptType=null;
 if(!prev||prev.month!==next.month){
  state.scheduleAnchor=next.year*12+next.month;
  state.periodEvents=[];
  state.current=null;
 }else if(!sameDate&&state.frequency==='daily'){
  state.periodEvents=[];
  state.current=null;
 }
 if(state.scheduleAnchor===null)state.scheduleAnchor=next.year*12+next.month;
 $('calendarSettings').hidden=true;
 $('status').textContent='';
 persist();renderTracker();renderSchedule();syncCleanLayout();
 if(!sameDate||!monthAlreadyGenerated())return;
 if(requiredFarmActions().length)showCalendarPrompt('pending','',false);
 else showCalendarPrompt('saved','Calendar saved. This period’s Farm Update has already been generated. You can move the date on.',false);
};
function renderTracker(){const running=state.active.filter(x=>!x.completed&&!x.actionRequired).sort((a,b)=>String(b.id).localeCompare(String(a.id)));$('activeCount').textContent=running.length;$('activeSummary').textContent=running.length+' active';const c=state.calendar;$('calendarDate').textContent=c?`${months[c.month]}, Year ${(c.year||0)+1} — Day ${c.day} of ${c.daysPerMonth}`:'Set up your calendar';$('calendarInfo').textContent=c?`${c.daysPerMonth} day${c.daysPerMonth===1?'':'s'} per month · Progress saved in this browser.`:'Choose your current month and days per month to begin.';$('advanceDay').disabled=!c;if(!c&&state.tracking)$('calendarSettings').hidden=false;
const root=$('activeList');root.replaceChildren();if(running.length){const rh=document.createElement('h3');rh.className='action-heading';rh.textContent='Events Still in Progress';root.append(rh)}if(!running.length){const p=document.createElement('p');p.textContent='No ongoing events. Generate an event to add it automatically.';root.append(p)}
running.forEach(item=>{const card=document.createElement('div');card.className='track-card';const top=document.createElement('div');top.className='track-top';const h=document.createElement('h3');h.textContent=item.title;const span=document.createElement('span');span.textContent=item.duration?.unit==='months'?`${item.duration.amount} month${item.duration.amount===1?'':'s'}`:displayDuration(item.duration?.amount||0);top.append(h,span);const desc=document.createElement('p');desc.textContent=displayEventDescription(item);const bar=document.createElement('div');bar.className='progress';const fill=document.createElement('div');fill.className='progress-fill';fill.style.width=item.total?100*(item.total-item.remaining)/item.total+'%':'100%';bar.append(fill);const bottom=document.createElement('div');bottom.className='track-bottom';const rem=document.createElement('small');rem.textContent=displayDuration(item.remaining)+' remaining';bottom.append(rem);if(item.earlyChoice){const btn=document.createElement('button');btn.className='action-done';btn.textContent='✓ I completed the alternative';btn.onclick=()=>completeAction(item);card.append(top,desc,bar,bottom,btn)}else card.append(top,desc,bar,bottom);root.append(card)});
const actionRoot=$('requiredActions');actionRoot.replaceChildren();
const actions=state.active.filter(x=>x.actionRequired&&!x.completed);
if(actions.length){
 const header=document.createElement('div');header.className='actions-heading-row';const h=document.createElement('h3');h.textContent=`Pending Offers & Actions (${actions.length})`;h.className='action-heading';header.append(h);actionRoot.append(header);
 const completable=actions.filter(x=>!x.pendingOffer);
 {
  const bulk=document.createElement('button');bulk.type='button';bulk.className='action-done bulk-complete';
  bulk.textContent=completable.length?`✓ Mark All ${completable.length} Actions Completed`:`✓ No Actions to Complete`;
  bulk.disabled=!completable.length;
  bulk.title='Confirm all required actions. Timed repairs then move into In Progress; saved offers are excluded.';
  bulk.onclick=completeRequiredFarmActions;
  header.append(bulk);
 }
}
actions.forEach(item=>{const card=document.createElement('div');card.className='track-card required-card';const title=document.createElement('strong');title.textContent=item.title;const desc=document.createElement('p');desc.textContent=displayEventDescription(item);const button=document.createElement('button');button.type='button';button.textContent=item.pendingOffer?'✓ Apply Offer When Used':'✓ Mark as Completed';button.className='action-done';button.onclick=()=>completeAction(item);const copy=document.createElement('div');copy.className='required-copy';copy.append(title,desc);card.append(copy,button);actionRoot.append(card)});
 renderHistory();renderFarmDashboard();renderBannerCompletion();if(typeof syncCleanLayout==='function')syncCleanLayout();}
function renderHistory(){const root=$('historyList');root.replaceChildren();$('historyPanel').hidden=!state.tracking;const completed=state.active.filter(e=>e.completed);if(!completed.length){const p=document.createElement('p');p.className='small-event-note';p.textContent='Completed events will appear here automatically.';root.append(p);return}
const years=[...new Set(completed.map(e=>e.created?.year||0))].sort((a,b)=>b-a);years.forEach(y=>{const yd=document.createElement('details');yd.className='history-year';yd.open=y===years[0];const ys=document.createElement('summary');ys.textContent=`Year ${y+1}`;yd.append(ys);for(let m=0;m<12;m++){const list=completed.filter(e=>(e.created?.year||0)===y&&(e.created?.month||0)===m);if(!list.length)continue;const md=document.createElement('details');md.className='history-month';md.open=y===years[0];const ms=document.createElement('summary');ms.textContent=`${months[m]} (${list.length})`;md.append(ms);list.forEach(e=>{const r=document.createElement('div');r.className='history-row';const name=document.createElement('strong');name.textContent=e.title;const info=document.createElement('small');info.textContent=`${displayEventDescription(e)} · Finished: ${dateLabel(e.finished)}`;r.append(name,info);md.append(r)});yd.append(md)}root.append(yd)})}
function requiredFarmActions(){
 return state.active.filter(item=>item.actionRequired&&!item.completed&&!item.pendingOffer);
}
function advance(){if(!state.tracking||!state.calendar)return;const c=state.calendar;
// Only immediate mandatory actions block the calendar. Saved offers can be applied at any later date.
const pending=requiredFarmActions();
if(pending.length){
  $('status').textContent='';
  showCalendarPrompt('pending');
  return;
}
calendarPromptType=null;
$('status').textContent='';
renderCalendarPrompt();
const newMonth=c.day>=c.daysPerMonth;
if(newMonth){c.day=1;c.month=(c.month+1)%12;if(c.month===0)c.year=(c.year||0)+1}else c.day++;
if(newMonth||state.frequency==='daily'){state.periodEvents=[];state.periodKey=null;state.current=null;}state.active.forEach(x=>{if(!x.completed&&!x.actionRequired&&x.remaining>0){x.remaining=Math.max(0,x.remaining-1);if(x.remaining===0){x.completed=true;x.finished={...c};queuePossibleInsuranceClaim(x);}}});
const drawDue=(state.frequency==='manual'?newMonth:dueForPeriod())&&!monthAlreadyGenerated();
if(drawDue&&generate())return;
persist();renderTracker();renderSchedule();syncCleanLayout();
if(!drawDue)$('status').textContent=`Date advanced to ${dateLabel(c)}.`;
}
$('advanceDay').onclick=advance;
$('activeToggle').onclick=()=>{toggleOngoing()};
function updateTracking(){state.tracking=$('enableTracking').checked;$('activeToggle').hidden=true;$('calendarSettings').hidden=!state.tracking;if(state.tracking&&!state.calendar)openSettings();persist();renderTracker();renderSchedule();syncCleanLayout()}
$('enableTracking').onchange=updateTracking;
function periodId(){const c=state.calendar;if(!c||state.frequency==='manual')return null;if(state.frequency==='daily')return `${c.year||0}-${c.month}-${c.day}`;const every=Number(state.frequency);const abs=(c.year||0)*12+c.month;return Math.floor((abs-(state.scheduleAnchor??abs))/every)}
function dueForPeriod(){if(!state.calendar||state.frequency==='manual')return false;if(state.frequency==='daily')return true;const c=state.calendar;const every=Number(state.frequency);const abs=(c.year||0)*12+c.month;return (abs-(state.scheduleAnchor??abs))%every===0}
function renderSchedule(){const manual=state.frequency==='manual';$('countField').hidden=false;$('scheduleBox').hidden=true;$('frequency').value=state.frequency;$('minEvents').value=String(state.minEvents);$('maxEvents').value=String(state.maxEvents);if(manual)return;const c=state.calendar;const status=$('scheduleStatus');const btn=$('revealDue');if(!state.tracking||!c){status.textContent='Enable Farm Calendar & Event Tracking and set your in-game date to schedule events.';btn.disabled=true;return}const period=periodId();btn.textContent=state.frequency==='daily'?`${months[c.month]} Farm Update — Day ${c.day}`:`${months[c.month]} Farm Update`;if(!dueForPeriod()){const abs=(c.year||0)*12+c.month;const anchor=state.scheduleAnchor??abs;const next=abs+(Number(state.frequency)-((abs-anchor)%Number(state.frequency)));status.textContent=`Next scheduled events will be due in ${months[next%12]}, Year ${Math.floor(next/12)+1}.`;btn.disabled=true;return}if(state.periodKey!==`${state.frequency}:${period}`){state.periodKey=`${state.frequency}:${period}`;persist()}btn.disabled=state.periodEvents.length>0;status.textContent=state.periodEvents.length?`${state.periodEvents.length} different events generated for ${months[c.month]}${state.frequency==='daily'?' Day '+c.day:''}. Select their photographs above to view each event.`:`Events are due for ${months[c.month]}${state.frequency==='daily'?' Day '+c.day:''}. Generate them when you're ready.`;}
$('frequency').onchange=()=>{calendarPromptType=null;state.frequency=$('frequency').value;if(state.calendar)state.scheduleAnchor=(state.calendar.year||0)*12+state.calendar.month;state.periodKey=null;state.periodEvents=[];state.current=null;persist();renderThumbnails();renderSchedule();syncCleanLayout()};
function updateEventRange(changed){let min=Number($('minEvents').value),max=Number($('maxEvents').value);if(min>max){if(changed==='min')max=min;else min=max;}state.minEvents=min;state.maxEvents=max;state.count=min===max?String(min):'random';persist();renderSchedule();syncCleanLayout();}
$('minEvents').onchange=()=>updateEventRange('min');
$('maxEvents').onchange=()=>updateEventRange('max');
$('revealDue').onclick=generate;

function monthAlreadyGenerated(){return !!(state.calendar&&state.monthGenerated[monthKey()]);}
function isFirstFarmUpdate(){
 return state.sequence===0&&state.used.length===0&&state.active.length===0&&
  state.periodEvents.length===0&&!state.current&&!Object.values(state.monthGenerated).some(Boolean);
}
function updateGoldLabel(){
 const b=$('generate'), sticky=$('sticky');
 if(!state.calendar||!state.tracking){b.disabled=false;sticky.disabled=false;b.textContent='⟳ FARM UPDATE';sticky.textContent='⟳ Farm Update';return;}
 const c=state.calendar, month=months[c.month];
 let label;
 if(!monthAlreadyGenerated()&&(state.frequency==='manual'||dueForPeriod())){
  label=isFirstFarmUpdate()?`Start in ${month}`:
   state.frequency==='daily'?`${month} Farm Update — Day ${c.day}`:`${month} Farm Update`;
 }else label=nextDateLabel();
 b.textContent='⟳  '+label.toUpperCase();sticky.textContent='⟳ '+label;
 b.disabled=false;sticky.disabled=false;
}
function mainGoldAction(){
 if(!state.tracking||!state.calendar){generate();return;}
 if(!monthAlreadyGenerated()&&(state.frequency==='manual'||dueForPeriod())){generate();return;}
 advance();
}
let setupOpen=false,ongoingOpen=true;
function syncCleanLayout(){
 const hasFarm=!!state.calendar&&state.tracking;
 $('calendarSettings').hidden=!state.tracking||!setupOpen;
 $('farmSetup').hidden=!setupOpen;
 $('farmStatus').hidden=!hasFarm;
 $('activeToggle').hidden=true;
 $('tracker').hidden=!hasFarm||!ongoingOpen;
 $('ongoingMount').hidden=!ongoingOpen;
 $('ongoingTop').setAttribute('aria-expanded',String(ongoingOpen));
 $('ongoingShow').textContent=ongoingOpen?'Hide ▴':'Show ▾';
 const running=state.active.filter(e=>!e.completed&&!e.actionRequired).length;const required=requiredFarmActions().length;
 $('ongoingCount').textContent=`${running} Ongoing · ${required} Action${required===1?'':'s'} Required`;
 if(hasFarm){const c=state.calendar;const nextMonth=months[(c.month+1)%12];$('farmDateTop').textContent=`${months[c.month]} — Year ${(c.year||0)+1} · Day ${c.day} of ${c.daysPerMonth}`;$('advanceTop').textContent=c.day>=c.daysPerMonth?`Advance to ${nextMonth}`:`Advance to Day ${c.day+1}`;}
 $('historyDetails').hidden=!hasFarm;
 $('compactFarmDate').parentElement.hidden=true;
 $('compactFarmDate').textContent=hasFarm?`${months[state.calendar.month]} — Year ${(state.calendar.year||0)+1} · Day ${state.calendar.day} of ${state.calendar.daysPerMonth}`:'YOUR FARM · Set up your calendar';
 const eventsHeading=hasFarm?`${months[state.calendar.month]} Farm Events`:'Farm Events';
 $('event-page-title').textContent=eventsHeading;
 $('mobileEventPageTitle').textContent=eventsHeading;
 if($('mobileFarmDate'))$('mobileFarmDate').textContent=hasFarm?`Year ${(state.calendar.year||0)+1} · Day ${state.calendar.day} of ${state.calendar.daysPerMonth}`:'';
 const startNote=$('farmStartNote');
 startNote.hidden=!(hasFarm&&isFirstFarmUpdate()&&(state.frequency==='manual'||dueForPeriod()));
 if(!startNote.hidden)startNote.textContent=`Your farm is ready to start in ${dateLabel(state.calendar)}. Start to generate your first events.`;
 updateGoldLabel();
 renderThumbnails();
 renderBannerCompletion();
}
function toggleOngoing(){ongoingOpen=!ongoingOpen;state.ongoingOpen=ongoingOpen;persist();syncCleanLayout()}
$('ongoingTop').onclick=toggleOngoing;

function showSetup(){setupOpen=true;$('farmSetup').hidden=false;$('closeSetup').hidden=!state.calendar;openSettings();$('calendarSettings').hidden=!$('enableTracking').checked;syncCleanLayout();$('farmSetup').scrollIntoView({behavior:'smooth',block:'start'})}
$('farmSettingsMenu').onclick=e=>{e.preventDefault();showSetup()};
$('finishSetup').onclick=()=>{
 state.tracking=$('enableTracking').checked;
 if(state.tracking)$('calendarSave').click();
 else{
  calendarPromptType=null;
  state.periodEvents=[];state.current=null;state.used=[];
  persist();renderTracker();renderSchedule();
 }
 setupOpen=false;syncCleanLayout();
 (calendarPrompt&&!calendarPrompt.hidden?calendarPromptButton:$('generate')).focus();
};
$('closeSetup').onclick=()=>{setupOpen=false;syncCleanLayout()};

// Reload without the saved state so the new farm uses the defaults.
const newFarmButton=document.createElement('button');
newFarmButton.type='button';
newFarmButton.id='newFarmReset';
newFarmButton.className='select-all';
newFarmButton.textContent='↻ Reset Random Events';
newFarmButton.style.cssText='display:block;margin:18px 0 6px;padding:11px 16px;';
newFarmButton.title='Clears Random Events settings and progress';
$('farmSetup').append(newFarmButton);
const resetExplanation=document.createElement('p');
resetExplanation.className='calendar-note';
resetExplanation.textContent='Clears events, history and calendar, and restores default Random Events settings. Your My Farm setup is kept.';
$('farmSetup').append(resetExplanation);
newFarmButton.addEventListener('click',()=>{
 farmDialog('Reset Random Events settings, events and calendar for this farm? Your My Farm setup is kept.',{title:'Reset Random Events',confirm:true,confirmLabel:'Yes, Reset Random Events',onConfirm:()=>{
 try{
  if(window.FSGCloudFarm){
   window.FSGCloudFarm.reset();
   return;
  }
  if(localStorage.getItem(FSGFarmSetup.key)===null)FSGFarmSetup.save(FSGFarmSetup.load());
  localStorage.removeItem(KEY);
 }catch(e){
  farmDialog('The browser could not clear the saved farm. Please try again.',{title:'Could Not Start New Farm'});
  return;
 }
 window.location.reload();
}});
});

const areaSection=document.createElement('section');
areaSection.className='crop-settings area-unit-settings';
areaSection.innerHTML='<h3>Field Measurements</h3><p>Choose which field-size measurement appears in your random events.</p><div class="area-unit-options" role="group" aria-label="Field measurements"><button type="button" data-unit="acres">Acres</button><button type="button" data-unit="hectares">Hectares</button></div>';
const areaButtons=[...areaSection.querySelectorAll('button')];
function syncAreaButtons(){areaButtons.forEach(b=>{const selected=b.dataset.unit===state.areaUnit;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected)})}
areaButtons.forEach(b=>b.addEventListener('click',()=>{state.areaUnit=b.dataset.unit;syncAreaButtons();persist();if(state.current)showEvent(state.current);renderTracker();renderSchedule()}));
syncAreaButtons();
// Keep the existing field measurement buttons and their appearance unchanged.
const currencySection=document.createElement('section');
currencySection.className='crop-settings area-unit-settings';
currencySection.innerHTML='<h3>Currency</h3><p>Choose the currency shown in random events.</p><div class="area-unit-options" role="group" aria-label="Currency"><button type="button" data-currency="GBP">£ Pound</button><button type="button" data-currency="EUR">€ Euro</button><button type="button" data-currency="USD">$ Dollar</button></div>';
const currencyButtons=[...currencySection.querySelectorAll('button')];
function syncCurrencyButtons(){currencyButtons.forEach(b=>{const selected=b.dataset.currency===state.currency;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected)})}
function refreshCurrency(){syncCurrencyButtons();document.querySelector('label[for="calcPrice"]').textContent='Normal price ('+currencySymbol()+')';document.querySelectorAll('#calcPriceOptions button').forEach(b=>{b.textContent=money(Number(b.dataset.price))});updateCalculator();if(state.current)showEvent(state.current);renderTracker();renderHistory()}
currencyButtons.forEach(b=>b.addEventListener('click',()=>{state.currency=b.dataset.currency;persist();refreshCurrency()}));
const unitCurrencyRow=document.createElement('div');unitCurrencyRow.className='fsg-unit-currency-row';unitCurrencyRow.append(areaSection,currencySection);
$('setupMount').prepend(unitCurrencyRow);
const unitCurrencyStyle=document.createElement('style');unitCurrencyStyle.textContent='.fsg-unit-currency-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.fsg-unit-currency-row>.crop-settings{margin:0;min-width:0}.fsg-unit-currency-row .area-unit-options{display:flex;flex-wrap:wrap;gap:7px}@media(max-width:540px){.fsg-unit-currency-row{gap:8px}.fsg-unit-currency-row>.crop-settings{padding:12px 8px}.fsg-unit-currency-row .area-unit-options button{font-size:.8rem;padding:7px 9px}}';document.head.append(unitCurrencyStyle);
syncCurrencyButtons();
const farmSetupLink=document.createElement('p');
farmSetupLink.className='calendar-note';
const editFarmLink=document.createElement('a');
editFarmLink.href=window.FSGCloudFarm
 ? '../my-farm/?farm='+encodeURIComponent(window.FSGCloudFarm.id)+'#random-events-farm'
 : '../my-farm/#random-events-farm';
editFarmLink.textContent='Edit Setup in My Farm';
editFarmLink.className='event-farm-link';
farmSetupLink.append(editFarmLink);
if(!window.FSGCloudFarm)$('setupMount').prepend(farmSetupLink);
if(window.FSGCloudFarm){
 $('calendarEdit').hidden=true;
 newFarmButton.textContent='Reset Farm Events progress';
 resetExplanation.textContent='Clears the calendar and event history for this farm.';
 $('historyPanel').before(newFarmButton,resetExplanation);
}
window.addEventListener('storage', event => {
 if(window.FSGCloudFarm||event.key!==FSGFarmSetup.key)return;
 Object.assign(state,FSGFarmSetup.load());
 renderSchedule();
});

// The calendar, tracking toggle, and frequency controls live in one setup panel.
$('setupMount').append($('tracking-optin-placeholder')||$('enableTracking').closest('.tracking-optin'),$('calendarSettings'),$('frequencyPanel'));
$('calendarEdit').onclick=showSetup;

// Compact three-column Farm Event Dashboard. This is a view of existing state only.
let dashboardOpen='';
const dashboardStyle=document.createElement('style');
dashboardStyle.textContent=`
#farmEventDashboard{margin:0 0 14px;color:#fff}
.fsg-dash-heading{font-size:1.18rem;color:#f0c568;margin:0 0 12px;font-weight:700}
.fsg-dash-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.fsg-dash-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:90px;padding:10px 5px;background:#0b3326;border:1px solid #b99043;border-radius:10px;color:white;cursor:pointer;font:inherit;text-align:center}
.fsg-dash-tab[aria-expanded="true"]{background:#12402f;border-color:#f1c469}
.fsg-dash-number{font-size:1.7rem;font-weight:800;color:#f1c469;line-height:1}
.fsg-dash-label{font-size:.83rem;font-weight:650}
.fsg-dash-arrow{color:#f1c469;font-size:.85rem}
.fsg-dash-content{margin-top:12px;display:grid;gap:9px}
.fsg-dash-row{background:#0b3326;border:1px solid #b99043;border-radius:8px;padding:12px;display:grid;gap:7px}
.fsg-dash-row strong{color:#fff}
.fsg-dash-row p{margin:0;color:#d5e4da;font-size:.9rem;line-height:1.45}
.fsg-dash-row small{color:#f1c469}
.fsg-dash-done{justify-self:end;border:1px solid #d9ad54;background:#0b3326;color:#f1c469;border-radius:7px;padding:8px 12px;font-weight:700;cursor:pointer}.fsg-dash-done:hover:not(:disabled){background:#194b37;border-color:#f1c469}
.fsg-dash-done.is-completed{background:#d8ad51;border-color:#e2b85d;color:#173b29;cursor:default}
.fsg-dash-progress{height:9px;border-radius:20px;overflow:hidden;background:#092f22;border:1px solid #426b52}
.fsg-dash-progress-fill{height:100%;background:linear-gradient(90deg,#c99a38,#f1c469);transition:width .2s}
.fsg-dash-row.is-completed{border-color:#a88b4b}
.fsg-dash-tile{display:flex;flex-direction:column;align-items:stretch;min-width:0;background:#0b3326;border:1px solid #b99043;border-radius:10px;overflow:hidden}
.fsg-dash-tile .fsg-dash-tab{border:0;border-radius:0;min-height:72px}
.fsg-dash-tile:has(.fsg-dash-tab[aria-expanded="true"]){border-color:#f1c469}
.fsg-dash-tile .fsg-dash-bulk{align-self:stretch;justify-self:stretch;margin:0 7px 8px;padding:7px 3px;font-size:.74rem;line-height:1.2}
.fsg-dash-bulk:disabled{opacity:.65;cursor:default}
.fsg-dash-empty{color:#d5e4da;margin:8px 0}.fsg-dash-bulk{justify-self:end;margin-top:5px;border:1px solid #d9ad54;background:#0b3326;color:#f1c469;border-radius:7px;padding:10px 14px;font:inherit;font-weight:700;cursor:pointer}.fsg-dash-bulk:hover{background:#194b37}
@media(max-width:420px){.fsg-dash-grid{gap:5px}.fsg-dash-tab{min-height:82px;padding:8px 3px}.fsg-dash-label{font-size:.72rem}.fsg-dash-number{font-size:1.5rem}}
`;
document.head.append(dashboardStyle);
const dashboard=document.createElement('div');dashboard.id='farmEventDashboard';
$('tracker').prepend(dashboard);
$('requiredActions').style.display='none';
$('activeList').style.display='none';
function renderFarmDashboard(){
 const isFinishedToday=x=>x.completed && (!state.calendar || (x.finished && x.finished.year===state.calendar.year && x.finished.month===state.calendar.month && x.finished.day===state.calendar.day));
 const outstanding=requiredFarmActions();
 const actions=outstanding;
 const offers=state.active.filter(x=>x.pendingOffer && (!x.completed || isFinishedToday(x)));
 const running=state.active.filter(x=>!x.completed&&!x.actionRequired);
 const counts={actions:outstanding.length,ongoing:running.length,offers:offers.length};
 dashboard.replaceChildren();
 const heading=document.createElement('h2');heading.className='fsg-dash-heading';heading.textContent='Farm Event Dashboard';dashboard.append(heading);
 const grid=document.createElement('div');grid.className='fsg-dash-grid';
 [['actions','Actions'],['ongoing','In Progress'],['offers','Saved Offers']].forEach(([key,label])=>{
  const tile=document.createElement('div');tile.className='fsg-dash-tile';
  const b=document.createElement('button');b.type='button';b.className='fsg-dash-tab';
  b.setAttribute('aria-expanded',String(dashboardOpen===key));
  b.innerHTML=`<span class="fsg-dash-number">${counts[key]}</span><span class="fsg-dash-label">${label}</span><span class="fsg-dash-arrow">${dashboardOpen===key?'▴':'▾'}</span>`;
  b.onclick=()=>{dashboardOpen=dashboardOpen===key?'':key;renderFarmDashboard()};tile.append(b);
  if(key==='actions'){
   const bulk=document.createElement('button');bulk.type='button';bulk.className='fsg-dash-bulk';
   bulk.textContent=outstanding.length?'✓ Complete All':'✓ All Done';bulk.disabled=!outstanding.length;
   bulk.title='Confirm outstanding actions and begin any waiting periods; saved offers are excluded.';
   bulk.onclick=completeRequiredFarmActions;
   tile.append(bulk);
  }
  grid.append(tile);
 });dashboard.append(grid);
 if(!dashboardOpen)return;
 const content=document.createElement('div');content.className='fsg-dash-content';dashboard.append(content);
 const items=dashboardOpen==='actions'?actions:dashboardOpen==='offers'?offers:running;
 if(!items.length){const p=document.createElement('p');p.className='fsg-dash-empty';p.textContent=dashboardOpen==='actions'?'No actions required.':dashboardOpen==='offers'?'No saved offers.':'No events in progress.';content.append(p);return;}
 items.forEach(item=>{
  const card=document.createElement('div');card.className='fsg-dash-row';if(item.completed)card.classList.add('is-completed');
  const title=document.createElement('strong');title.textContent=item.title;card.append(title);
  const desc=document.createElement('p');desc.textContent=displayEventDescription(item);card.append(desc);
  if(dashboardOpen==='ongoing'){
   const progress=document.createElement('div');progress.className='fsg-dash-progress';progress.setAttribute('role','progressbar');
   const percent=item.total?Math.max(0,Math.min(100,100*(item.total-item.remaining)/item.total)):0;progress.setAttribute('aria-valuenow',String(Math.round(percent)));progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');
   const fill=document.createElement('div');fill.className='fsg-dash-progress-fill';fill.style.width=percent+'%';progress.append(fill);card.append(progress);
   const rem=document.createElement('small');rem.textContent=item.duration?.unit==='months'?`${Math.ceil(item.remaining/(state.calendar?.daysPerMonth||3))} month(s) remaining`:displayDuration(item.remaining)+' remaining';card.append(rem);
  }
  if(dashboardOpen!=='ongoing'){
   const btn=document.createElement('button');btn.type='button';btn.className='fsg-dash-done';
   btn.textContent=item.completed?'✓ Completed':item.pendingOffer?'✓ Apply Offer When Used':'✓ Mark as Completed';
   if(item.completed){btn.classList.add('is-completed');btn.disabled=true;}else btn.onclick=()=>completeAction(item);card.append(btn);
  }
  content.append(card);
 });

}

$('tracker').querySelector('.calendar-box').hidden=true;
// The farm date is already displayed above the advance button; avoid duplicating it inside the tracker.
const duplicateFarmDate=$('compactFarmDate');if(duplicateFarmDate?.parentElement)duplicateFarmDate.parentElement.hidden=true;
$('ongoingMount').append($('tracker'));
$('historyPanel').hidden=false;
const hist=$('historyPanel');const summary=document.createElement('summary');summary.textContent='Farm Event History — Show / Hide';const detail=document.createElement('details');detail.className=hist.className;detail.id='historyDetails';hist.parentNode.insertBefore(detail,hist);detail.append(summary,hist);hist.className='history-content';hist.style.cssText='margin-top:8px;border:0;padding:0;background:transparent';
if(!state.calendar){setupOpen=true;$('calendarSettings').hidden=!state.tracking}
$('enableTracking').checked=state.tracking;drawCats();if(!state.current)state.current=browsableEvents()[0]||null;showEvent(state.current);updateTracking();renderSchedule();syncCleanLayout();refreshCurrency();
if(mobileTools&&mobilePlay.matches&&state.current)focusMobileEvent();
if(typeof IntersectionObserver!=='undefined'){const obs=new IntersectionObserver(es=>{$('sticky').classList.toggle('show',!es[0].isIntersecting)},{threshold:.2});obs.observe($('generate'))}

