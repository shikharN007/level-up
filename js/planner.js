/* Level Up — questionnaire and plan generator. */
(function(){
const Q=[
 {id:'name',t:'text',q:'What should your crew call you?',ph:'Your name',req:1},
 {id:'sex',t:'choice',q:'Sex',hint:'Used for calorie maths and starting weights.',o:[['male','Male'],['female','Female']],req:1},
 {id:'age',t:'num',q:'How old are you?',u:'years',min:13,max:90,req:1},
 {id:'height',t:'num',q:'Height',u:'cm',min:120,max:230,req:1,hint:'6 ft = 183 cm, 5 ft 6 in = 168 cm'},
 {id:'weight',t:'num',q:'Current weight',u:'kg',min:30,max:250,step:0.1,req:1},
 {id:'goal',t:'multi',q:'What are your goals?',hint:'Pick all that apply. Lose fat + build muscle becomes a body recomposition plan.',req:1,o:[['fatloss','Lose fat'],['recomp','Lose fat and build muscle'],['muscle','Build muscle'],['stamina','Stamina and running'],['maintain','Stay healthy, maintain']],req:1},
 {id:'goalW',t:'num',q:'Goal weight',u:'kg',min:30,max:250,step:0.1,hint:'Leave it as your current weight if you only care about how you look and feel.',def:a=>a.weight},
 {id:'cond',t:'multi',q:'Anything we should plan around?',hint:'Pick all that apply. This stays private to you.',o:[['pcos','PCOS / PCOD'],['adhd','ADHD or easily distracted'],['thyroid','Thyroid condition'],['sugar','Diabetes or prediabetes'],['bp','High blood pressure'],['knee','Knee pain'],['back','Lower back pain'],['shoulder','Shoulder pain'],['none','None of these']]},
 {id:'safety',t:'multi',q:'Safety check',hint:'Pick any that are true. It changes your plan to keep you safe.',o:a=>[...(a.sex==='female'?[['preg','Pregnant or breastfeeding']]:[]),['heart','Chest pain, fainting or dizziness when active, or a heart condition'],['ed','I have struggled with an eating disorder, or tracking food makes me anxious'],['none','None of these']]},
 {id:'job',t:'choice',q:'Your work day is mostly…',o:[['desk','Sitting (desk job, study)'],['stand','On my feet (shop, teaching)'],['phys','Physical work']],req:1},
 {id:'stepsNow',t:'choice',q:'Steps on a normal day right now?',o:[['3000','Under 4,000'],['5500','4,000 to 7,000'],['8500','7,000 to 10,000'],['11000','Over 10,000'],['5000','No idea']],req:1},
 {id:'exp',t:'choice',q:'Training experience',o:[['1','Beginner (never trained or long break)'],['1.5','Some (under 1 year)'],['2','Intermediate (1-3 years)'],['3','Advanced (3+ years)']],req:1},
 {id:'equip',t:'multi',q:'Where can you train?',hint:'Pick all that apply, e.g. PG gym on weekdays and home at weekends.',o:[['home0','Home, no equipment'],['homeDB','Home with dumbbells'],['small','Small gym (dumbbells, barbell, bench)'],['gym','Full gym (machines, cables, racks)']],req:1},
 {id:'extras',t:'multi',q:'Do you also have any of these?',skip:a=>arr(a.equip).includes('gym'),o:a=>[...(!arr(a.equip).includes('small')?[['h','A bench (or a sturdy step)']]:[]),...(arr(a.equip).includes('small')?[['r','A squat rack']]:[]),['p','A pull-up bar'],['k','Resistance bands'],['none','None']]},
 {id:'days',t:'choice',q:'How many days a week can you train?',o:[['2','2 days'],['3','3 days'],['4','4 days'],['5','5 days'],['6','6 days']],req:1},
 {id:'len',t:'choice',q:'How long per session?',o:[['30','30 min'],['45','45 min'],['60','60 min']],req:1},
 {id:'focus',t:'multi',q:'What do you want to focus on?',hint:'Pick up to 3.',max:3,o:[['full','Whole body'],['core','Core and abs'],['arms','Arms'],['legs','Legs'],['glutes','Glutes'],['chest','Chest'],['back','Back'],['shoulders','Shoulders']]},
 {id:'cardio',t:'multi',q:'Cardio goals',hint:'Pick all that apply. Your main program follows the most demanding one.',o:[['none','Just daily steps'],['fat','Fat-burn cardio (walk, cycle)'],['5k','Run 5K'],['10k','Run faster 5K / 10K'],['hiit','Stamina (short intervals)']],req:1},
 {id:'canRun',t:'choice',q:'How long can you run without stopping?',skip:a=>!arr(a.cardio).some(x=>['5k','10k'].includes(x)),o:[['0','Under 2 minutes'],['10','5 to 10 minutes'],['20','20+ minutes']]},
 {id:'runGoal',t:'text',q:'Target 5K time (optional)',ph:'e.g. 28:00',skip:a=>!arr(a.cardio).some(x=>['5k','10k'].includes(x)),hint:'Minutes:seconds. Leave blank to just finish.'},
 {id:'diet',t:'choice',q:'How do you eat?',o:[['veg','Vegetarian'],['egg','Vegetarian + eggs'],['nonveg','Non-vegetarian'],['vegan','Vegan'],['jain','Jain']],req:1},
 {id:'allergy',t:'text',q:'Allergies or foods you avoid (optional)',ph:'e.g. lactose, peanuts, mushrooms'},
 {id:'wake',t:'time',q:'Usual wake-up time',def:()=>'06:45',req:1},
 {id:'sleep',t:'time',q:'Usual bedtime',def:()=>'23:00',req:1},
 {id:'work',t:'range',q:'Work or college hours (Mon-Fri)',hint:'Leave blank if they change a lot.',def:()=>['09:00','18:00']},
 {id:'when',t:'choice',q:'When will you train?',o:[['morning','Morning, before work'],['lunch','Lunch break'],['after','Straight after work'],['night','Late evening']],req:1},
 {id:'kitchen',t:'choice',q:'Your kitchen',o:[['full','Full kitchen'],['basic','Basic (microwave, kettle, induction)'],['none','No kitchen (PG/hostel food)']],req:1},
 {id:'fridge',t:'choice',q:'Do you have a fridge?',o:[['yes','Yes'],['freezer','Yes, with a freezer'],['no','No']],req:1},
 {id:'prepDay',t:'choice',q:'Meal-prep day',o:[['0','Sunday'],['6','Saturday'],['3','Wednesday'],['-1','I won\'t meal prep']],req:1},
 {id:'weekend',t:'multi',q:'Weekends usually look like…',hint:'Pick all that apply.',o:[['same','Same routine'],['travel','Travel or home visits'],['social','Eating out with friends']],req:1},
 {id:'struggle',t:'multi',q:'What usually breaks your streak?',o:[['crave','Junk cravings'],['friends','Friends and eating out'],['tired','Too tired after work'],['bored','Getting bored or distracted'],['late','Late nights'],['stress','Stress eating'],['none','Nothing yet']]}
];

const arr=x=>Array.isArray(x)?x:(x==null||x===''?[]:[x]);
const mainGoal=a=>{const G=arr(a.goal);return (G.includes('fatloss')&&G.includes('muscle'))||G.includes('recomp')?'recomp':G.includes('fatloss')?'fatloss':G.includes('muscle')?'muscle':G.includes('stamina')?'stamina':'maintain'};
const r5=x=>Math.round(x/5)*5, r10=x=>Math.round(x/10)*10;
const tm=s=>{if(!s)return null;const[a,b]=s.split(':').map(Number);return a*60+b};
const ft=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const has=(a,k,v)=>arr(a[k]).includes(v);
const uid=()=>Math.random().toString(36).slice(2,9);

function targets(a){
 const w=+a.weight,h=+a.height,age=+a.age,F=a.sex==='female',bmi=w/((h/100)**2);
 const bmr=10*w+6.25*h-5*age+(F?-161:5);
 const base={desk:1.25,stand:1.4,phys:1.6}[a.job]||1.3;
 const af=Math.min(1.9,base+0.04*(+a.days||3)+((+a.stepsNow||5000)>=8500?0.05:0));
 const tdee=bmr*af;
 const pcos=has(a,'cond','pcos'),teen=age<18,preg=has(a,'safety','preg'),ed=has(a,'safety','ed');
 let adj={fatloss:pcos||bmi<23?-0.15:-0.2,recomp:(w-(+a.goalW||w))>3?-0.15:-0.1,muscle:0.08,stamina:(+a.goalW<w?-0.1:0),maintain:0}[mainGoal(a)]??0;
 const notes=[];
 if(teen){adj=Math.max(0,adj);notes.push('You\'re under 18, so this plan doesn\'t cut calories. You\'re still growing: eat to fuel training and build habits. Check any weight-loss plans with a parent and a doctor.')}
 if(preg){adj=0;notes.push('Pregnant or breastfeeding: no calorie deficit. Get your doctor\'s OK before starting or changing exercise, and follow their guidance on weight.')}
 let kcal=tdee*(1+adj);const floor=F?1200:1500;
 if(adj<0)kcal=Math.max(kcal,floor,bmr*0.95);
 kcal=r10(kcal);
 const refW=bmi>30?Math.max(+a.goalW||w,(h/100)**2*27):w;
 const gpk={fatloss:1.8,recomp:1.8,muscle:1.8,stamina:1.6,maintain:1.6}[mainGoal(a)]||1.6;
 const protein=r5(refW*(teen?1.4:gpk));
 const fat=Math.round(kcal*(pcos?0.3:0.27)/9),carbs=Math.max(0,Math.round((kcal-protein*4-fat*9)/4));
 const fiber=Math.max(25,Math.round(kcal/1000*14));
 const water=Math.min(16,Math.max(8,Math.round(w*35/250)));
 const steps=Math.max(6000,Math.min(10000,Math.round(((+a.stepsNow||5000)+2000)/500)*500));
 const rate=adj<0?(tdee-kcal)*7/7700:0;
 const toLose=w-(+a.goalW||w);
 const weeks=rate>0&&toLose>0?Math.ceil(toLose/rate):null;
 let fiveK=null;if(a.runGoal&&/^\d{1,2}:\d{2}$/.test(a.runGoal.trim())){const[m,s]=a.runGoal.trim().split(':').map(Number);fiveK=m*60+s}
 return{bmr:Math.round(bmr),tdee:r10(tdee),kcal,protein,fat,carbs,fiber,water,steps,sleep:teen?8.5:7.5,fiveK,tokens:2,rate:+rate.toFixed(2),weeks,hide:ed,bmi:+bmi.toFixed(1),notes,startW:w,goalW:+a.goalW||w,bossHp:1000};
}

function ctxOf(a){
 let eq='n';for(const e of arr(a.equip))for(const ch of ({home0:'n',homeDB:'nd',small:'ndbh',gym:'ndbhrcpk'}[e]||''))if(!eq.includes(ch))eq+=ch;
 for(const x of a.extras||[])if(x!=='none'&&!eq.includes(x))eq+=x;
 const w=+a.weight,h=+a.height,bmi=w/((h/100)**2),avoid=new Set();
 if(has(a,'cond','knee')||bmi>32||has(a,'safety','preg')){avoid.add('K');avoid.add('J')}
 if(has(a,'cond','back'))avoid.add('B');
 if(has(a,'cond','shoulder'))avoid.add('S');
 let lvl=Math.round(+a.exp||1);if(has(a,'safety','heart')||has(a,'safety','preg'))lvl=1;
 return{eq,avoid,lvl,exp:+a.exp||1,sex:a.sex==='female'?1:0};
}
function candidates(pat,c){
 const ok=e=>e[3]===pat&&[...e[2]].every(ch=>c.eq.includes(ch))&&![...(e[10]||'')].some(f=>c.avoid.has(f));
 let L=LU_EX.filter(e=>ok(e)&&e[4]<=c.lvl);
 if(!L.length)L=LU_EX.filter(e=>ok(e)&&e[4]<=c.lvl+1);
 if(!L.length)L=LU_EX.filter(ok);
 const loaded=e=>/[dbc]/.test(e[2]);
 if(/[dbc]/.test(c.eq)&&!['core','cond'].includes(pat)&&L.some(loaded))L=L.filter(loaded);
 return L;
}
function startW(e,c){const s=e[6+c.sex];if(s==null)return null;const m={1:1,1.5:1.3,2:1.6,3:2}[c.exp]||1;let v=s*m;const st=e[8]||2.5;v=Math.round(v/st)*st;if(e[2].includes('b')&&e[2]!=='bh'&&v<20&&e[3]!=='biceps')v=20;return +v.toFixed(1)}
function exItem(e,c,i,compoundFirst){
 const acc=['biceps','triceps','delt','calf'].includes(e[3]);
 let reps=e[5]==='t'?(e[3]==='carry'?'30-45':c.exp>=2?'30-60':'20-40'):acc?'10-15':e[3]==='core'?'10-15':'8-12';
 if(i===0&&compoundFirst&&c.exp>=2&&e[5]==='r'&&!acc)reps=e[3]==='hinge'?'5-6':'5-8';
 const sets=e[3]==='core'&&e[5]==='t'?3:(c.exp>=3&&i<2?4:3);
 return{ex:e[0],sets,reps,w:startW(e,c)};
}
function buildWorkout(tplKey,variant,c,focus,len,wi){
 const tpl=LU_TEMPLATES[tplKey];let pats=[...tpl.p];
 const extra=[];for(const f of focus)for(const p of (LU_FOCUS[f]||[]))if(!extra.includes(p))extra.push(p);
 const cap={30:5,45:6,60:7}[len]||6;
 const rot=extra.length?[...extra.slice(wi%extra.length),...extra.slice(0,wi%extra.length)]:[];const add=rot.filter(p=>pats.filter(x=>x===p).length<2).slice(0,2);
 const ci=pats.lastIndexOf('core');pats.splice(ci<0?pats.length:ci,0,...add);
 while(pats.length>cap){let i=-1;
  for(const r of ['carry','calf','cond']){const j=pats.lastIndexOf(r);if(j>=0&&!add.includes(r)){i=j;break}}
  if(i<0){const cs=pats.map((p,j)=>p==='core'?j:-1).filter(j=>j>=0);if(cs.length>1)i=cs[cs.length-1]}
  if(i<0)i=pats.length-1;pats.splice(i,1)}
 const used=new Set(),items=[];
 pats.forEach((p,i)=>{const L=candidates(p,c).filter(e=>!used.has(e[0]));if(!L.length)return;const cnt=items.filter(x=>LU_EX.find(e=>e[0]===x.ex)[3]===p).length;const e=L[(variant+wi+cnt)%L.length];used.add(e[0]);items.push(exItem(e,c,i,true))});
 return{name:tpl.name,items};
}

function schedule(a,c){
 const n=+a.days||3,CA=arr(a.cardio).filter(x=>x!=='none'),cardio=CA.length>0;
 let sN=n<=3?n:(cardio?n-2:n);sN=Math.max(2,sN);
 const travel=arr(a.weekend).includes('travel');
 const DAYS={2:[1,4],3:travel?[1,3,4]:[1,3,5],4:travel?[1,2,4,5]:[1,2,4,5],5:travel?[1,2,3,4,5]:[1,2,3,5,6],6:[1,2,3,4,5,6]};
 const sd=DAYS[sN];
 const split={2:['FA','FB'],3:['FA','FB','FC'],4:['UA','LA','UB','LB'],5:['UA','LA','PU','PL','LG'],6:['PU','PL','LG','PU','PL','LG']}[sN];
 const focus=(a.focus||[]).filter(f=>f!=='full');
 const workouts={},sch={0:{},1:{},2:{},3:{},4:{},5:{},6:{}},letters='ABCDEF',seen={};
 split.forEach((k,i)=>{seen[k]=(seen[k]||0);const W=buildWorkout(k,seen[k]++,c,focus,+a.len||45,i);const key=letters[i];W.name=W.name+(split.filter(x=>x===k).length>1?' '+(seen[k]):'');workouts[key]=W;sch[sd[i]].w=key});
 let cd=[];if(cardio){const free=[0,1,2,3,4,5,6].filter(d=>!sd.includes(d)&&!(travel&&d===5));
  const want=n>=5&&CA.some(x=>['5k','10k'].includes(x))?3:2;
  const order=travel?[6,2,4,0,3,1]:[2,4,6,0,3,5,1];
  for(const d of order)if(free.includes(d)&&cd.length<want)cd.push(d);
  for(const d of [2,4,6,1,3,5])if(cd.length<want&&!cd.includes(d))cd.push(d);
  cd.sort((x,y)=>((x+6)%7)-((y+6)%7)).forEach((d,i)=>sch[d].c=i)}
 return{workouts,sch};
}
function cardioType(a,c){
 const low=c.avoid.has('J');
 const CA=arr(a.cardio).filter(x=>x!=='none');if(!CA.length&&arr(a.goal).includes('stamina'))CA.push('fat');const M={fat:low?'lowimp':'zone2','5k':'run5k_beg','10k':'run_int',hiit:low?'lowimp':'hiit'};for(const k of ['10k','5k','hiit','fat'])if(CA.includes(k))return M[k];return null;
}

function meals(a,T){
 const M=LU_MEALS[a.diet]||LU_MEALS.veg;
 return LU_SLOTS.map(([k,n,f])=>({id:k,name:n,k:r10(T.kcal*f),p:r5(T.protein*(k==='s'||k==='n'?0.12:0.25)),opts:[...M[k]]}));
}
function prep(a){
 if(a.prepDay==='-1')return{day:-1,steps:['No batch prep: keep 3 easy protein options ready (curd, roasted chana, a protein shake' +(a.diet==='egg'||a.diet==='nonveg'?', boiled eggs':'')+').','Plan tomorrow\'s food the night before (takes 2 minutes).']};
 const d=+a.prepDay,fr=a.fridge!=='no',fz=a.fridge==='freezer',S=[];
 if(a.kitchen==='none'){S.push('No kitchen: buy ready protein for the week: curd/hung curd, paneer, roasted chana, sprouts'+(a.diet==='egg'||a.diet==='nonveg'?', boiled eggs':'')+(a.diet==='nonveg'?', grilled chicken from a trusted place':'')+', whey or soy protein.','Add a protein side to every mess/PG meal (paneer cubes, curd, chana, eggs).','Pack snack bags: 40 g roasted chana or 30 g makhana per day.');return{day:d,steps:S}}
 const P={veg:['Soya chunk masala: 200 g dry → 4 portions','Rajma or chole: one big pot → 4 katoris'],egg:['Boil 10 eggs (keep in shell, in the fridge, up to a week)','Soya chunk masala or rajma: one pot → 4 portions'],nonveg:['Grill or curry 800 g chicken → 4 portions','Boil 10 eggs'],vegan:['Tofu bhurji or stir-fry: 400 g tofu → 3 portions','Soya chunk masala + chole: one pot each'],jain:['Paneer tikka (no onion/garlic): 400 g → 4 portions','Moong dal: one pot → 4 katoris']}[a.diet]||[];
 S.push(...P);
 S.push('Carbs: rice for the first 2 days only; rotis/wraps or fresh rice after that.','Chop a salad box (cucumber, carrot, tomato) — keeps 3 days.','Pack snack bags: roasted chana or makhana, one per day.','Overnight-oats jars: oats + chia pre-measured, add milk at night.');
 if(!fr)S.push('No fridge: cook only for today and tomorrow; rely on dry staples (oats, roasted chana, peanuts, makhana, protein powder) and buy curd/paneer fresh.');
 else S.push(fz?'Eat cooked dal/legumes within 3-4 days; freeze portions for day 4 and 5 and thaw the night before.':'Eat cooked dal/legumes within 3-4 days. Cool quickly, keep sealed, reheat until steaming hot. Do a 20-minute mini prep midweek for the rest.');
 return{day:d,steps:S};
}
function reminders(a,T,sch,c){
 const R=[],add=(title,t,days)=>{if(t==null)return;R.push({id:uid(),title,time:ft(t),days,on:true})};
 const all=[0,1,2,3,4,5,6],wk=[1,2,3,4,5],train=all.filter(d=>sch[d].w||sch[d].c!=null);
 const wake=tm(a.wake)??405,sl=tm(a.sleep)??1380,ws=a.work&&tm(a.work[0]),we=a.work&&tm(a.work[1]);
 add('Drink a glass of water',wake+5,all);
 if(!T.hide)add('Weigh-in (before food)',wake+10,all);
 add('Breakfast: protein first',ws!=null?Math.min(ws-30,wake+60):wake+45,all);
 if(ws!=null&&we!=null){for(let t=ws+120;t<we-30;t+=150)if(Math.abs(t-780)>30)add('Water break: one glass',t,wk)}else add('Water break: one glass',wake+300,all);
 add('Lunch, then a 10-minute walk',13*60,all);
 const tt={morning:wake+20,lunch:12*60+30,after:we!=null?we+15:18*60,night:20*60}[a.when]||18*60;
 if(a.when==='morning')add('Quick pre-workout snack (banana or chai)',Math.max(wake+5,tt-20),train);else add('Pre-workout snack',tt-90,train);
 add('Workout time. Just start the warm-up',tt,train);
 add('Steps check: walk if you\'re short',19*60+30,all);
 if(has(a,'cond','pcos'))add('10-minute walk after dinner',21*60,all);
 if(has(a,'cond','adhd'))add('Pack your gym bag for tomorrow',sl-60,train.map(d=>(d+6)%7));
 add('Wind down: phone away, lights low',sl-45,all);
 add('Bedtime',sl,all);
 if(+a.prepDay>=0)add('Meal prep time',11*60,[+a.prepDay]);
 add('Weekly check-in: weight average, photos',18*60,[0]);
 return R.sort((x,y)=>x.time.localeCompare(y.time));
}
function quests(a,T,sch,prepD){
 const all=[0,1,2,3,4,5,6],train=all.filter(d=>sch[d].w||sch[d].c!=null),Q=[];
 if(!T.hide)Q.push({id:'protein',name:'Hit your protein',xp:30,days:all,ic:'bowl'});
 Q.push({id:'steps',name:'Steps goal',xp:20,days:all,ic:'steps'},{id:'nojunk',name:'No unplanned junk',xp:25,days:all,ic:'no'},{id:'sleep',name:'In bed on time',xp:15,days:all,ic:'bed'});
 if(has(a,'cond','adhd')||has(a,'struggle','tired'))Q.push({id:'gymfirst',name:'Train before the couch',xp:10,days:train,ic:'bolt'});
 if(has(a,'cond','pcos')||has(a,'cond','sugar'))Q.push({id:'postwalk',name:'10-min walk after a meal',xp:15,days:all,ic:'steps'});
 Q.push({id:'photo',name:'Photo proof',xp:20,days:all,ic:'camera'});
 if(prepD>=0)Q.push({id:'prep',name:'Meal prep',xp:50,days:[prepD],ic:'pot'});
 if(has(a,'struggle','stress'))Q.push({id:'breathe',name:'5 min slow breathing',xp:10,days:all,ic:'smile'});
 return Q;
}
function notes(a,T){
 const N={tips:[],health:[...T.notes],safety:[]};
 if(has(a,'safety','heart'))N.safety.push('You ticked chest pain, fainting/dizziness or a heart condition. See a doctor and get their OK before hard training. Your plan starts gentle.');
 if(T.hide)N.safety.push('Because tracking food can feel stressful for you, calorie and protein numbers are hidden. Your plan focuses on regular meals, training and sleep. Talking to a doctor or an eating-disorder specialist can really help.');
 N.safety.push('Stop and get help if you feel chest pain, faintness, unusual breathlessness, or sharp joint pain. This app is coaching, not medical advice.');
 if(has(a,'cond','pcos'))N.health.push('PCOS: protein at every meal, high fibre (aim '+T.fiber+' g), and slow carbs (dal, oats, millets, brown rice) help with insulin resistance and cravings.','PCOS: strength train 3× a week and walk 10 minutes after meals. Your calorie deficit is gentler (15%) to protect energy and hormones.','PCOS: your weight can swing 1-2 kg around your period. Trust the 7-day average. Ask your doctor before starting supplements such as inositol or changing any medicine.');
 if(a.sex==='female'&&!has(a,'cond','pcos'))N.health.push('Weight can rise 1-2 kg around your period from water. The 7-day average smooths it out.');
 if(has(a,'cond','thyroid'))N.health.push('Thyroid: take your medicine exactly as prescribed (usually empty stomach). Your doctor should check levels before big diet changes.');
 if(has(a,'cond','sugar'))N.health.push('Blood sugar: spread carbs across meals, pair them with protein and fibre, and walk after meals. Don\'t change medicine timing without your doctor.');
 if(has(a,'cond','bp'))N.health.push('Blood pressure: go easy on salt and packaged food, avoid holding your breath while lifting, and check with your doctor before intense intervals.');
 if(has(a,'cond','knee'))N.health.push('Knees: jumping and deep lunges are swapped out. Pain (not soreness) means reduce range or weight; see a physio if it lasts 2+ weeks.');
 if(has(a,'cond','back'))N.health.push('Back: heavy spinal loading is swapped out. Keep a neutral spine and build core strength first.');
 if(has(a,'cond','shoulder'))N.health.push('Shoulders: overhead pressing and dips are swapped out. Keep presses pain-free.');
 if(has(a,'cond','adhd'))N.tips.push('ADHD: make the gym automatic. Pack the bag the night before and go straight to train before you sit down.','The 10-minute deal: you only promise the warm-up. After 10 minutes you may stop. You almost never will.','Your favourite playlist or podcast is only allowed during workouts.','Swap 1-2 exercises every 4 weeks for novelty (Train → edit).','Body-double: train with a crew member and check each other\'s feed.','Never miss twice. A bad day just needs the minimum: a walk, protein, bed on time.');
 if(has(a,'struggle','crave'))N.tips.push('Cravings: use the Craving SOS button. Name it, wait 10 minutes, then swap or spend a treat token.');
 if(has(a,'struggle','friends')||arr(a.weekend).includes('social'))N.tips.push('Friends: say yes, but decide your order before you go. Protein first, one carb, skip sugary drinks.');
 if(has(a,'struggle','tired'))N.tips.push('Tired after work: eat your pre-workout snack about 90 minutes before training. Chill time comes after the workout, guilt-free.');
 if(has(a,'struggle','late'))N.tips.push('Late nights: phone charges outside your bed area; the wind-down reminder is your cue.');
 if(has(a,'struggle','stress'))N.tips.push('Stress: try 4 seconds in, 6 seconds out for 5 minutes before reaching for food.');
 if(arr(a.weekend).includes('travel'))N.tips.push('Travel weekends: pack a protein-heavy meal for the journey and do your long cardio at home.');
 N.tips.push('Treat tokens: you get '+T.tokens+' planned treats a week. They never break your streak.');
 return N;
}

window.LU_Q=Q;
window.LU_generatePlan=function(a){
 const T=targets(a),c=ctxOf(a),{workouts,sch}=schedule(a,c),ct=cardioType(a,c);
 if(ct){workouts.CARDIO={name:LU_CARDIO[ct].name,cardio:ct,items:[]}}
 const now=new Date(),d=new Date(now);d.setDate(d.getDate()+((8-d.getDay())%7||7));
 const start=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const pr=prep(a);
 return{v:1,answers:a,created:new Date().toISOString(),start,targets:T,workouts,sch,meals:meals(a,T),prep:pr,reminders:reminders(a,T,sch,c),quests:quests(a,T,sch,pr.day),notes:notes(a,T),diet:a.diet,sex:a.sex};
};
window.LU_mainGoal=mainGoal;window.LU_ctx=ctxOf;window.LU_candidates=candidates;window.LU_startW=startW;
})();

/* The coach plan built in chat (Gurgaon–Agra, 16 weeks). */
window.LU_coachPlan=function(){
 const a={name:'',sex:'male',age:23,height:183,weight:86.5,goal:['fatloss','stamina'],goalW:76.5,cond:['adhd'],safety:['none'],job:'desk',stepsNow:'5500',exp:'1',equip:['small'],extras:['none'],days:'5',len:'45',focus:['core','arms','legs'],cardio:['5k'],canRun:'0',runGoal:'25:00',diet:'veg',allergy:'',wake:'06:45',sleep:'23:00',work:['08:30','17:30'],when:'after',kitchen:'basic',fridge:'yes',prepDay:'0',weekend:['travel'],struggle:['crave','friends','tired']};
 const p=LU_generatePlan(a);
 Object.assign(p.targets,{kcal:2200,protein:140,fat:60,carbs:280,steps:8000,water:12,fiveK:1500});
 p.start='2026-12-21';
 const it=(ex,sets,reps,w)=>({ex,sets,reps,w});
 p.workouts={
  A:{name:'Strength A (legs + push)',items:[it('gsq',3,'8-12',12),it('dbb',3,'8-12',10),it('rdl',3,'8-12',20),it('row1',3,'10-12',12),it('dbl',2,'10-10',0),it('plk',3,'30-45',null),it('far',3,'30-45',16)]},
  B:{name:'Strength B (pull + overhead)',items:[it('dl',3,'5-6',40),it('ohp',3,'8-12',8),it('csr',3,'10-12',10),it('spl',2,'10-10',0),it('pu',3,'8-20',null),it('dbug',3,'10-10',null),it('spk',2,'20-40',null)]},
  C:{name:'Strength C (arms + core)',items:[it('idb',3,'8-12',10),it('gb',3,'10-12',30),it('stp',2,'10-10',0),it('cur',3,'10-12',7.5),it('tri',3,'10-12',10),it('ham',2,'12-12',7.5),it('revcr',3,'12-12',null)]},
  CARDIO:{name:'Couch to 5K',cardio:'run5k_beg',items:[]}};
 p.sch={0:{},1:{w:'A'},2:{c:0},3:{w:'B'},4:{w:'C'},5:{},6:{c:1}};
 p.meals=[{id:'b',name:'Breakfast',k:610,p:41,opts:['Overnight protein oats: 50 g oats + 250 ml milk + 1 scoop whey + banana + chia','2 moong-besan chillas with 50 g paneer + milk','200 g Greek yogurt + 40 g muesli + whey']},{id:'l',name:'Lunch',k:630,p:42,opts:['Soya-rajma power bowl (Sunday prep) + salad','Chole + soya pulao','Tofu-veg wrap (2 rotis) + sprouts']},{id:'s',name:'Snack (4:30)',k:230,p:8,opts:['40 g roasted chana + apple','Whey in water + fruit','30 g makhana + chaas']},{id:'d',name:'Dinner',k:630,p:33,opts:['80 g paneer + 100 g tofu bhurji + 2 rotis + sabzi','PG dinner + 100 g paneer cubes','Tofu stir-fry + 2 rotis']},{id:'n',name:'Night',k:150,p:14,opts:['200 g hung curd with cinnamon']}];
 p.prep={day:0,steps:['Soya chunk masala: 200 g dry → 4 lunch portions','Rajma or chole: one big pot → 4 katoris','Paneer-tofu bhurji for Mon and Tue dinner','Rice for Mon and Tue only; rotis or PG rice after','4 × 40 g roasted chana + 2 × 30 g makhana bags','Salad box: cucumber, carrot, onion + lemon','4 overnight-oats jars: oats + chia pre-measured','Buy fresh paneer/tofu for Wed–Thu. Eat cooked legumes within 4 days.']};
 return p;
};
