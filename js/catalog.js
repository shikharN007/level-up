/* Level Up — exercise catalogue, foods and meal ideas.
   Exercise: [id, name, equipment, pattern, level, type, startMale, startFemale, step, cue, flags]
   equipment letters (all required): n none, d dumbbells, b barbell, h bench, r squat rack,
   c cable/machine, p pull-up bar, k resistance band.  type: r reps, t seconds.
   start weights are for a beginner, per hand for dumbbells; null = bodyweight.
   flags: K hard on knees, B hard on lower back, S hard on shoulders, J jumping/high impact. */
window.LU_EX = [
 // squat
 ['legpress','Leg press','c','squat',1,'r',60,40,10,'Feet shoulder width, lower until knees ~90°, don\'t lock knees',''],
 ['gsq','Goblet squat','d','squat',1,'r',12,6,2.5,'Hold DB at chest, knees out, sit between heels',''],
 ['bsq','Barbell back squat','br','squat',2,'r',30,20,5,'Bar on upper back, brace, hips and knees bend together','B'],
 ['fsq','Barbell front squat','br','squat',3,'r',30,20,5,'Elbows high, torso upright','B'],
 ['boxsq','Box squat (to a chair)','n','squat',1,'r',null,null,0,'Sit back to touch the chair, stand tall',''],
 ['bwsq','Bodyweight squat','n','squat',1,'r',null,null,0,'Chest up, knees track over toes',''],
 ['tsq','Tempo squat (3 s down)','n','squat',2,'r',null,null,0,'Slow 3-second lowering, pause, stand',''],
 ['jsq','Jump squat','n','squat',3,'r',null,null,0,'Land softly, knees out','KJ'],
 ['wallsit','Wall sit','n','squat',1,'t',null,null,0,'Thighs parallel, back flat on wall',''],
 // hinge
 ['rdl','Barbell Romanian deadlift','b','hinge',1,'r',20,20,5,'Hips back, flat back, bar slides down thighs',''],
 ['dbrdl','DB Romanian deadlift','d','hinge',1,'r',10,6,2.5,'Hips back, DBs close to legs, flat back',''],
 ['dl','Barbell deadlift','b','hinge',2,'r',40,30,5,'Bar over mid-foot, chest up, push the floor away','B'],
 ['slrdl','Single-leg RDL','n','hinge',2,'r',null,null,0,'Hinge on one leg, hips square, reach long',''],
 ['bpghm','Backpack good morning','n','hinge',1,'r',null,null,0,'Backpack on, hips back, soft knees, flat back','B'],
 // lunge / single leg
 ['dbl','DB walking lunge','d','lunge',1,'r',6,4,2,'Long step, back knee nearly touches floor','K'],
 ['spl','DB split squat','d','lunge',1,'r',6,4,2,'Torso tall, front heel down',''],
 ['stp','DB step-up','dh','lunge',1,'r',6,4,2,'Drive through front heel, control down',''],
 ['dbbss','DB Bulgarian split squat','dh','lunge',2,'r',6,4,2,'Back foot on bench, front knee over toes','K'],
 ['revl','Reverse lunge','n','lunge',1,'r',null,null,0,'Step back, front heel down',''],
 ['bss','Bulgarian split squat (chair)','n','lunge',2,'r',null,null,0,'Back foot on chair, sit straight down','K'],
 ['splbw','Split squat','n','lunge',1,'r',null,null,0,'Feet staggered, drop back knee straight down',''],
 // glutes
 ['hipthr','Barbell hip thrust','bh','glute',1,'r',30,20,5,'Upper back on bench, squeeze glutes 1 s at top',''],
 ['dbhip','DB hip thrust','dh','glute',1,'r',12,10,2.5,'DB on hips, chin tucked, full lockout',''],
 ['gb','Barbell glute bridge','b','glute',1,'r',30,20,5,'Towel on bar, squeeze 1 s at top',''],
 ['gbr','Glute bridge','n','glute',1,'r',null,null,0,'Heels close, push hips up, squeeze',''],
 ['slgb','Single-leg glute bridge','n','glute',2,'r',null,null,0,'One leg up, hips level',''],
 ['bandwalk','Band lateral walk','k','glute',1,'r',null,null,0,'Band above knees, small side steps, stay low',''],
 ['donkey','Donkey kick','n','glute',1,'r',null,null,0,'On all fours, kick heel to ceiling, no back arch',''],
 // horizontal push
 ['chestpress','Machine chest press','c','hpush',1,'r',25,15,5,'Shoulder blades back, press smoothly',''],
 ['dbb','Flat DB bench press','dh','hpush',1,'r',10,5,2.5,'Shoulder blades squeezed back, elbows ~45°',''],
 ['idb','Incline DB press','dh','hpush',1,'r',10,5,2.5,'Bench ~30°, press up and slightly in',''],
 ['dbfp','DB floor press','d','hpush',1,'r',10,5,2.5,'Lie on floor, elbows touch floor softly',''],
 ['bb','Barbell bench press','bhr','hpush',2,'r',30,20,2.5,'Use a spotter, feet planted, bar to mid-chest','S'],
 ['incpu','Incline push-up (hands on bench/table)','n','hpush',1,'r',null,null,0,'Body straight like a plank',''],
 ['pu','Push-up','n','hpush',2,'r',null,null,0,'Hands under shoulders, chest to floor',''],
 ['dpu','Decline push-up (feet up)','n','hpush',3,'r',null,null,0,'Feet on chair, core tight','S'],
 // vertical push
 ['mshp','Machine shoulder press','c','vpush',1,'r',15,10,5,'Back on pad, press without shrugging','S'],
 ['ohp','Seated DB shoulder press','dh','vpush',1,'r',8,4,2,'Upright bench, don\'t arch your back','S'],
 ['sdbohp','Standing DB shoulder press','d','vpush',1,'r',8,4,2,'Squeeze glutes, press overhead','S'],
 ['bbohp','Barbell overhead press','b','vpush',2,'r',20,15,2.5,'Bar from collarbone to overhead, head through','S'],
 ['bandohp','Band overhead press','k','vpush',1,'r',null,null,0,'Stand on band, press up',''],
 ['pike','Pike push-up','n','vpush',2,'r',null,null,0,'Hips high, head moves toward floor','S'],
 // horizontal pull
 ['cablerow','Seated cable row','c','hpull',1,'r',30,20,5,'Chest up, pull to belly, squeeze',''],
 ['row1','One-arm DB row','d','hpull',1,'r',12,6,2.5,'Elbow to hip, no twisting',''],
 ['csr','Chest-supported DB row','dh','hpull',1,'r',10,5,2.5,'Chest on incline pad, squeeze shoulder blades',''],
 ['bbrow','Barbell bent-over row','b','hpull',2,'r',30,20,5,'Hinge 45°, pull to belly button','B'],
 ['bandrow','Band row','k','hpull',1,'r',null,null,0,'Anchor band, pull elbows back',''],
 ['towrow','Towel door row','n','hpull',1,'r',null,null,0,'Towel around a sturdy door handle, lean back, pull',''],
 ['invrow','Inverted row (under a sturdy table)','n','hpull',2,'r',null,null,0,'Body straight, pull chest to edge',''],
 // vertical pull
 ['latpd','Lat pulldown','c','vpull',1,'r',30,20,5,'Pull bar to upper chest, elbows down',''],
 ['negpull','Negative pull-up','p','vpull',2,'r',null,null,0,'Jump up, lower slowly for 3-5 s',''],
 ['pullup','Pull-up','p','vpull',3,'r',null,null,0,'Full hang to chin over bar',''],
 ['hang','Dead hang','p','vpull',1,'t',null,null,0,'Hang with active shoulders',''],
 ['dbpo','DB pullover','dh','vpull',1,'r',10,6,2.5,'Arms slightly bent, stretch lats',''],
 ['bandpd','Band pulldown','k','vpull',1,'r',null,null,0,'Anchor high, pull elbows to ribs',''],
 ['superman','Superman pull','n','vpull',1,'r',null,null,0,'Lie face down, lift chest, pull elbows down',''],
 // core
 ['plk','Plank','n','core',1,'t',null,null,0,'Glutes tight, ribs down',''],
 ['spk','Side plank','n','core',1,'t',null,null,0,'Hips high, straight line',''],
 ['dbug','Dead bug','n','core',1,'r',null,null,0,'Lower back glued to floor',''],
 ['birddog','Bird dog','n','core',1,'r',null,null,0,'Opposite arm and leg, hips still',''],
 ['revcr','Reverse crunch','n','core',1,'r',null,null,0,'Curl hips up, slow down',''],
 ['hollow','Hollow hold','n','core',2,'t',null,null,0,'Lower back down, arms and legs long',''],
 ['mtncl','Mountain climbers','n','core',1,'r',null,null,0,'Fast knees, hips level','J'],
 ['pallof','Band Pallof press','k','core',1,'r',null,null,0,'Resist rotation, press out and hold',''],
 ['hkr','Hanging knee raise','p','core',2,'r',null,null,0,'No swinging, curl knees up',''],
 ['cablecr','Cable crunch','c','core',1,'r',20,15,5,'Crunch ribs to hips',''],
 // carry
 ['far','Farmer carry (40 s)','d','carry',1,'t',16,8,2.5,'Walk tall, grip hard',''],
 ['suit','Suitcase carry (each side)','d','carry',1,'t',12,6,2.5,'One DB, don\'t lean',''],
 // arms & shoulders
 ['cur','DB bicep curl','d','biceps',1,'r',7.5,4,2.5,'Elbows pinned, no swing',''],
 ['ham','Hammer curl','d','biceps',1,'r',7.5,4,2.5,'Thumbs up, slow down',''],
 ['bbcurl','Barbell curl','b','biceps',1,'r',15,10,2.5,'Elbows still, squeeze at top',''],
 ['cablecurl','Cable curl','c','biceps',1,'r',15,10,2.5,'Elbows pinned',''],
 ['bandcurl','Band curl','k','biceps',1,'r',null,null,0,'Stand on band, curl up',''],
 ['bpcurl','Backpack curl (books inside)','n','biceps',1,'r',null,null,0,'Hold straps, curl slowly',''],
 ['tri','Overhead DB triceps extension','d','triceps',1,'r',10,5,2.5,'One DB, both hands, elbows up',''],
 ['kick','DB triceps kickback','d','triceps',1,'r',5,3,1,'Upper arm still, straighten fully',''],
 ['ropepd','Cable rope pushdown','c','triceps',1,'r',15,10,2.5,'Elbows at sides, split rope at bottom',''],
 ['dip','Bench dip','n','triceps',1,'r',null,null,0,'Hands on chair, elbows back','S'],
 ['dmpu','Diamond push-up','n','triceps',2,'r',null,null,0,'Hands together under chest',''],
 ['latr','DB lateral raise','d','delt',1,'r',4,2,1,'Lead with elbows, stop at shoulder height',''],
 ['rfly','DB rear-delt fly','d','delt',1,'r',4,2,1,'Hinge forward, arms wide',''],
 ['facepull','Cable face pull','c','delt',1,'r',15,10,2.5,'Pull to eyes, elbows high',''],
 ['bandpa','Band pull-apart','k','delt',1,'r',null,null,0,'Arms straight, squeeze shoulder blades',''],
 ['ytw','Prone Y-T-W raise','n','delt',1,'r',null,null,0,'Face down, thumbs up, slow',''],
 ['calf','Standing calf raise','n','calf',1,'r',null,null,0,'Full stretch, pause at top',''],
 ['dbcalf','DB calf raise','d','calf',1,'r',12,8,2.5,'Slow, full range',''],
 // conditioning
 ['jj','Jumping jacks','n','cond',1,'t',null,null,0,'Light on your feet','J'],
 ['highk','High knees','n','cond',1,'t',null,null,0,'Drive knees up, pump arms','J'],
 ['burpee','Burpee','n','cond',2,'r',null,null,0,'Chest down, jump up','KJ'],
 ['skip','Skipping (rope)','n','cond',1,'t',null,null,0,'Small hops, wrists turn the rope','J'],
 ['march','Marching on the spot','n','cond',1,'t',null,null,0,'Knees up, arms swing','']
];
window.LU_PATTERN_NAMES={squat:'Squat',hinge:'Hip hinge',lunge:'Single leg',glute:'Glutes',hpush:'Chest push',vpush:'Shoulder press',hpull:'Row',vpull:'Pull-down',core:'Core',carry:'Carry',biceps:'Biceps',triceps:'Triceps',delt:'Shoulders',calf:'Calves',cond:'Cardio burst'};

/* Workout templates: list of patterns. */
window.LU_TEMPLATES={
 FA:{name:'Full body A',p:['squat','hpush','hinge','hpull','core','carry']},
 FB:{name:'Full body B',p:['hinge','vpush','lunge','vpull','core','core']},
 FC:{name:'Full body C',p:['lunge','hpush','glute','hpull','biceps','triceps','core']},
 UA:{name:'Upper A',p:['hpush','hpull','vpush','vpull','biceps','triceps']},
 UB:{name:'Upper B',p:['vpush','hpull','hpush','vpull','delt','core']},
 LA:{name:'Lower A',p:['squat','hinge','lunge','calf','core']},
 LB:{name:'Lower B',p:['hinge','squat','glute','lunge','core']},
 PU:{name:'Push',p:['hpush','vpush','hpush','delt','triceps','triceps']},
 PL:{name:'Pull',p:['vpull','hpull','hpull','delt','biceps','biceps']},
 LG:{name:'Legs',p:['squat','hinge','lunge','glute','calf','core']}
};
window.LU_FOCUS={arms:['biceps','triceps'],core:['core'],legs:['lunge','squat'],glutes:['glute'],chest:['hpush'],back:['hpull','vpull'],shoulders:['delt'],full:[]};

/* Cardio programs: [upToWeek, session 1, session 2, optional session 3] */
window.LU_CARDIO={
 run5k_beg:{name:'Couch to 5K',blocks:[[3,'8 × (1 min jog + 1.5 min walk)','25-30 min of run 2 min / walk 1 min','30 min brisk walk'],[6,'6 × (3 min jog + 1 min walk)','20-25 min continuous easy run','30 min brisk walk'],[9,'5 × 400 m at goal pace, 2 min walk','4-5 km easy','30-40 min brisk walk'],[12,'4 × 800 m at goal pace, 2 min rest','5 km easy + 4 × 20 s strides (wk 12: 5K test)','30 min easy'],[99,'3 × 1 km at goal pace, 2 min rest','6 km easy (wk 16: 5K race)','30 min easy']]},
 run_int:{name:'Faster 5K / 10K',blocks:[[4,'6 × 400 m at goal pace, 90 s jog','6-7 km easy','20 min tempo (comfortably hard)'],[8,'5 × 800 m at goal pace, 2 min jog','7-8 km easy','25 min tempo'],[12,'4 × 1 km slightly faster than goal pace','8-10 km easy','2 × 12 min tempo'],[99,'Race-pace 3 × 1.6 km','10 km easy','5K or 10K time trial every 4 weeks']]},
 zone2:{name:'Fat-burn cardio',blocks:[[4,'30 min brisk walk or cycle (can talk, not sing)','40 min brisk walk','20 min easy cycle or swim'],[8,'40 min incline walk or cycle','45 min brisk walk','10 × (1 min fast + 1 min easy)'],[99,'45 min zone-2 cardio','50 min long walk or hike','12 × (40 s fast + 80 s easy)']]},
 lowimp:{name:'Low-impact cardio',blocks:[[4,'25 min brisk walk (flat)','25 min cycling or swimming','15 min marching + step-ups'],[8,'35 min incline walk','35 min cycling','20 min low-impact circuit'],[99,'45 min walk with hills','45 min cycling','8 × (1 min hard cycle + 1 min easy)']]},
 hiit:{name:'Stamina intervals',blocks:[[4,'8 × (20 s skipping + 40 s rest)','30 min brisk walk','8 × (30 s high knees + 30 s rest)'],[8,'10 × (30 s skipping + 30 s rest)','35 min jog or cycle','EMOM 12 min: 10 burpees/5 squats'],[99,'12 × (40 s hard + 20 s easy)','40 min jog or cycle','20 min circuit']]}
};

/* Foods: [name, kcal, protein g, tags] tags: d dairy, e egg, m meat/fish, r onion/garlic/root, x junk */
window.LU_FOODS=[
 ['Protein overnight oats',610,41,'d'],['Overnight oats (no whey)',450,17,'d'],['Soya-rajma power bowl',630,42,'r'],['Paneer-tofu bhurji + 2 rotis',630,33,'dr'],['Hung curd 200 g',150,14,'d'],
 ['Roti (1)',120,4,''],['Paratha, plain (1)',220,5,''],['Rice (1 katori)',195,4,''],['Brown rice (1 katori)',180,4,''],['Dal (1 katori)',150,9,''],['Rajma/chole (1 katori)',190,11,'r'],['Sabzi (1 katori)',110,3,'r'],['Salad (1 plate)',40,2,''],
 ['Paneer 100 g',265,18,'d'],['Low-fat paneer 100 g',200,20,'d'],['Tofu 100 g',76,8,''],['Soya chunks 50 g dry',173,26,''],['Sprouts (1 katori)',100,7,''],['Roasted chana 40 g',150,8,''],['Makhana 30 g',105,3,''],['Peanuts 30 g',170,7,''],['Peanut butter 1 tbsp',95,4,''],
 ['Whey (1 scoop)',120,24,'d'],['Soy/pea protein (1 scoop)',115,23,''],['Milk 250 ml',145,8,'d'],['Soy milk 250 ml',100,8,''],['Curd 200 g',120,7,'d'],['Greek yogurt 150 g',100,12,'d'],['Chaas (1 glass)',40,2,'d'],
 ['Moong/besan chilla (1)',115,6,'r'],['Poha (1 plate)',250,5,'r'],['Upma (1 plate)',250,6,'r'],['Idli (2) + sambar',220,8,'r'],['Dosa (1) + sambar',300,8,'r'],['Oats 50 g dry',190,7,''],['Muesli 40 g',150,4,''],['Brown bread (2 slices)',140,6,''],
 ['Banana',105,1,''],['Apple',78,0,''],['Guava',70,3,''],['Orange',60,1,''],['Papaya (1 bowl)',60,1,''],['Dates (3)',70,1,''],['Dark chocolate 2 squares',110,2,''],
 ['Boiled egg (1)',78,6,'e'],['Egg bhurji (3 eggs)',300,19,'er'],['Omelette (2 eggs)',190,13,'er'],['Egg curry + 2 roti',520,24,'er'],
 ['Chicken breast 100 g cooked',165,31,'m'],['Chicken curry (1 katori)',250,22,'mr'],['Tandoori chicken (2 pcs)',260,30,'mr'],['Fish curry (1 katori)',220,20,'mr'],['Grilled fish 100 g',140,26,'m'],['Chicken rice bowl',600,40,'m'],
 ['Chai with sugar',90,3,'d'],['Black coffee',5,0,''],['Coffee with milk',80,3,'d'],
 ['Samosa (1)',260,5,'rx'],['Pizza slice',285,12,'dx'],['Burger',450,15,'dx'],['Cold drink 330 ml',140,0,'x'],['French fries (medium)',330,4,'rx'],['Maggi (1 pack)',350,8,'x'],['Momos (6)',300,10,'rx'],['Chole bhature (1 plate)',700,18,'rx'],['Gulab jamun (1)',150,2,'dx'],['Biryani (1 plate)',650,20,'rx'],['Pav bhaji (1 plate)',600,14,'drx'],['Ice cream (1 scoop)',140,2,'dx'],['Bedai-kachori plate',450,10,'rx'],['Petha (2 pcs)',160,0,'x'],['Beer (330 ml)',150,1,'x']
];

/* Meal ideas per diet and slot. */
window.LU_MEALS={
 veg:{b:['Overnight protein oats (oats + milk + whey or hung curd)','Moong/besan chilla stuffed with paneer','Greek yogurt + muesli + fruit','Paneer bhurji sandwich on brown bread'],l:['Soya-rajma rice bowl + salad','Dal + 2 roti + sabzi + curd','Chole + rice + salad','Paneer/tofu wrap + sprouts'],s:['Roasted chana + fruit','Sprouts chaat','Makhana + chaas','Whey shake + fruit'],d:['Paneer-tofu bhurji + 2 roti + sabzi','Dal + roti + sabzi + paneer side','Soya chunk curry + rice','Besan chilla + curd'],n:['Hung curd / Greek yogurt','Turmeric milk','50 g paneer cubes']},
 egg:{b:['Egg bhurji (3 eggs) + toast','Overnight protein oats','Omelette (2 eggs) + paneer + toast','Greek yogurt + muesli + boiled egg'],l:['Egg curry + rice + salad','Dal + 2 roti + sabzi + curd','Soya-rajma bowl','Egg wrap + sprouts'],s:['Boiled eggs (2) + fruit','Roasted chana + fruit','Sprouts chaat','Whey shake'],d:['Egg bhurji + 2 roti + sabzi','Paneer-tofu bhurji + roti','Dal + roti + boiled eggs','Soya curry + rice'],n:['Hung curd','Milk','2 boiled egg whites']},
 nonveg:{b:['Egg bhurji (3 eggs) + toast','Omelette + chicken sandwich','Overnight protein oats','Greek yogurt + muesli + eggs'],l:['Chicken rice bowl + salad','Fish curry + rice + salad','Chicken curry + 2 roti + curd','Dal + roti + chicken side'],s:['Boiled eggs (2) + fruit','Roasted chana + fruit','Whey shake','Chicken tikka (4 pcs)'],d:['Grilled chicken/fish + 2 roti + veg','Chicken curry + rice','Egg curry + roti','Tandoori chicken + salad + roti'],n:['Hung curd','Milk','2 boiled egg whites']},
 vegan:{b:['Tofu bhurji + toast','Oats with soy milk + peanut butter + soy protein','Besan chilla + peanut chutney','Poha with peanuts + soy milk'],l:['Soya-rajma rice bowl','Dal + 2 roti + sabzi','Chole + rice + salad','Tofu wrap + sprouts'],s:['Roasted chana + fruit','Peanuts + fruit','Soy milk shake','Sprouts chaat'],d:['Tofu stir-fry + rice','Soya chunk curry + roti','Dal + roti + tofu side','Moong dal khichdi + salad'],n:['Soy milk','Roasted chana 30 g','Soy protein shake']},
 jain:{b:['Moong chilla with paneer (no onion/garlic)','Overnight protein oats','Greek yogurt + muesli + fruit','Paneer sandwich (no onion)'],l:['Dal + roti + lauki/turai sabzi + curd','Paneer + capsicum sabzi + roti','Moong dal khichdi + curd','Rajma (no onion/garlic) + rice'],s:['Makhana + chaas','Roasted chana + fruit','Whey shake','Fruit + curd'],d:['Paneer bhurji (no onion/garlic) + roti','Moong dal + roti + sabzi','Tofu + capsicum + rice','Besan chilla + curd'],n:['Milk','Hung curd','50 g paneer']}
};
window.LU_SLOTS=[['b','Breakfast',0.25],['l','Lunch',0.30],['s','Snack',0.10],['d','Dinner',0.25],['n','Night',0.10]];
