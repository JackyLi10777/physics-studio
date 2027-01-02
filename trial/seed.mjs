// The class is fictional. AI wrote the example questions and diagrams for this trial.
import {readFileSync} from 'node:fs';
import {SYLLABUS,SKILLS} from '../.studio/js/syllabus.js';
import {reasoning} from './reasoning.mjs';
import addFlightPair from "./flight-pair.mjs";
export async function seed(fake, Timestamp, callable) {
 const fixture=JSON.parse(readFileSync(new URL('../.studio/tests/fixtures/trial.json',import.meta.url)));
 const now=Date.now(), day=86400000, stamp=n=>Timestamp.fromMillis(now+day*n);
 const teacher={name:'Ms Lam',uid:'t1',email:'demo-teacher@staff.example'};
 const names=['Alex Lee','Ada Tang','Ben So','Chloe Ho','Daniel Wong','Eden Yip','Frank Ko','Gordon Lam','Hayden Yu','Isaac Li','Jo Chan','Kris Tam'];
 const students=names.map((name,i)=>({name,uid:'p'+i,email:'trial'+i+'@students.example'}));
 const put=(p,v)=>fake.store.set(p,v);
 put('teachers/'+teacher.email,{role:'teacher'});
 put('classes/demo',{name:'4A Physics',studentEmails:students.map(x=>x.email),createdBy:teacher.email,createdAt:stamp(-60)});
 put('classRosters/demo',{roster:students.map(({name,email},i)=>({name,email,no:i+1}))});
 students.forEach(s=>{put('members/'+s.email,{classIds:['demo']});put('users/'+s.uid,{...s,lastLogin:stamp(-1)})});
 put('meta/topics',{topics:fixture.topics,books:fixture.books});
 const items=[];
 const add=(ch,text,options,key,explanation,sub=0,skill)=>{
  const book=fixture.books.find(b=>b.chapters.some(c=>c.id===String(ch))), c=book.chapters.find(c=>c.id===String(ch));
  const i=items.length+1,id='lab'+i;
  const subtopic=typeof sub==='string'?sub:c.subtopics[sub];
  skill??=[2,4,6,11,12,13,16,17,18,19,20,24,25,26,27,28,30].includes(i)?'Numerical calculation':[5,7,8,15,29].includes(i)?'Algebraic & proportional reasoning':'Conceptual understanding';
  const form=i<=30 ? 'F4' : book.book>5 ? 'F6' : book.book>=4 ? 'F5' : [1,2,17,18,19].includes(ch)?'F3':'F4';
  if(!SYLLABUS.flatMap(b=>b.chapters).find(x=>x.id===String(ch)).subtopics.includes(subtopic)||!SKILLS.some(s=>s.name===skill)||!key.match(/^[ABCD]$/)||options.length!==4||new Set(options).size!==4||items.some(x=>x.textHtml==='<p>'+text+'</p>'))throw Error('Check sample '+i);
  const q={id,topic:book.en,form,paper:'Lab',year:'Sample',questionNumber:i+'',subtopics:[subtopic],chapters:[String(ch)],skills:[skill],optionsType:'list',figures:[],optionKeys:['A','B','C','D'],textHtml:text.includes('<table')?'<p>'+text.replace('<table','</p><table'):'<p>'+text+'</p>',optionsHtml:Object.fromEntries(options.map((s,k)=>['ABCD'[k],'<p>'+s+'</p>'])),active:true};
  if([1,2,4,5,6,103].includes(i)){
   const name=id+'.png';q.figures.push(name);
   fake.files.set('figures/'+name,readFileSync(new URL('./'+name,import.meta.url)));
  }
  items.push(q); put('questions/'+id,q);put('answerKeys/'+id,{answer:key,solution:'<p>'+explanation+'</p>'});
 };
 add(10,'A ball rolls off a level table at 4 m/s. Another rolls off at 8 m/s from the same height. Ignore air resistance. How do their times in the air compare?',['The faster ball lands first.','Both land at the same time.','The slower ball lands first.','It depends on their masses.'],'B','Both have zero initial vertical velocity. For the same drop height, $t=\\sqrt{2h/g}$ regardless of horizontal speed.');
 add(9,'A stationary trolley is struck by an identical trolley moving at 6 m/s. They couple together. What is their common speed if the net external impulse is zero?',['0 m/s','2 m/s','3 m/s','6 m/s'],'C','Conservation of momentum gives $6m=2mv$, so $v=3$ m/s.');
 add(8,'A motor lifts a crate at constant speed. It lifts the same crate through the same height in half the time. How does its average useful power change?',['It halves.','It stays the same.','It quadruples.','It doubles.'],'D','The useful work is unchanged. Power is the energy transferred per second.');
 add(5,'A train slows uniformly from 20 m/s to rest in 5 s. How far does it travel?',['25 m','50 m','75 m','100 m'],'B','Its average speed is 10 m/s. Multiply by 5 s.');
 add(10,'A marble leaves a horizontal shelf. With no air resistance, what changes if the shelf is four times as high and the launch speed stays the same?',['The flight time doubles.','The flight time quadruples.','The range is unchanged.','The flight time halves.'],'A','The drop height is proportional to the square of the flight time. The horizontal range also doubles.');
 add(9,'A ball of mass 0.2 kg moves to the right at 5 m/s. It rebounds to the left at 5 m/s. What is the magnitude of its change in momentum?',['0 kg m/s','1 kg m/s','2 kg m/s','5 kg m/s'],'C','Its momentum changes from +1 to −1 kg m/s. The magnitude of the change is 2 kg m/s.');
 add(8,'A cart moving at speed v has kinetic energy E. If its speed is tripled, what is its new kinetic energy?',['3E','6E','9E','27E'],'C','Kinetic energy is proportional to the square of the speed.');
 add(5,'A stone is dropped from rest. Ignoring air resistance, what is the ratio of distances travelled in the first and second seconds?',['1 : 1','1 : 2','1 : 3','1 : 4'],'C','Total displacement varies as time squared. The second second adds four units minus one.');
 add(18,'Light enters glass from air at an oblique angle. Which quantity remains constant?',['Wavelength','Frequency','Speed','Direction'],'B','The oscillation frequency is set by the source.');
 add(18,'A ray in glass reaches a glass–air boundary at an angle larger than the critical angle. What happens?',['It passes straight through.','It bends towards the normal.','It travels along the boundary.','It is totally internally reflected.'],'D','Light is travelling from the optically denser to the less dense medium, beyond the critical angle.',1);
 add(21,'A cell has an e.m.f. of 3 V and internal resistance of 1 Ω. What is its terminal voltage when delivering 0.5 A?',['0.5 V','2 V','2.5 V','3.5 V'],'C','The internal voltage drop is 0.5 V. Subtract this from the e.m.f.','Terminal Voltage and Internal Resistance of a Battery');
 add(1,'Equal masses of water at 20 °C and 60 °C are mixed in an insulated cup. Ignore the heat capacity of the cup. What is the final temperature?',['20 °C','30 °C','40 °C','60 °C'],'C','With equal heat capacities and no losses, the temperature changes have equal magnitude.');
 add(2,'A 2 kg block gains 1,600 J and warms by 4 K. What is its specific heat capacity in J/(kg K)?',['100','200','400','800'],'B','Divide 1600 by 2 × 4.');
 add(10,'A package is released from a plane flying horizontally at constant speed. Neglecting air resistance, where is it relative to the plane just before landing?',['Vertically below it','Behind it','In front of it','It has no horizontal velocity'],'A','The plane and the package keep the same horizontal velocity.');
 add(12,'Two small spheres attract gravitationally. What happens to the force when the distance between their centres doubles?',['It doubles.','It halves.','It is quartered.','It stays the same.'],'C','Gravitational force is inversely proportional to the square of separation.');
 add(17,'A ray makes an angle of 30° with a plane mirror. What angle does the reflected ray make with the normal?',['15°','30°','60°','90°'],'C','The angle of incidence is measured from the normal.');
 add(21,'Three identical resistors are connected in parallel. Each has a resistance of 12 Ω. Find the equivalent resistance.',['4 Ω','6 Ω','12 Ω','36 Ω'],'A','Conductances add in parallel.',1);
 add(5,'A runner accelerates uniformly at 2 m/s² from rest for 6 s. What is the final speed?',['3 m/s','8 m/s','12 m/s','36 m/s'],'C','Use change of speed = acceleration × time.');
 add(18,'A light wave travels at 2.0 × 10⁸ m/s in a material. Its speed in vacuum is 3.0 × 10⁸ m/s. What is the refractive index of the material?',['0.67','1.0','1.5','2.0'],'C','Divide the speed in vacuum by the speed in the material.');
 add(17,'A student stands 2 m from a plane mirror and moves 0.5 m closer. What is the new distance between the student and the image?',['1 m','1.5 m','2 m','3 m'],'D','The image is as far behind the mirror as the student is in front of it.');
 {
  add(18,'A ray in air enters a block of clear glass at an angle of incidence of 45°. What happens to its angle with the normal?',['It decreases.','It increases.','It stays at 45°.','It becomes 90°.'],'A','Light slows down as it enters the optically denser material, so the ray bends towards the normal.');
  add(18,'A glass block has a critical angle of about 42° at a glass–air boundary. Which ray undergoes total internal reflection?',['From air at 60°','From glass at 30°','From air at 40°','From glass at 50°'],'D','The light must approach from the glass and the angle measured from the normal must exceed the critical angle.',1);
  add(5,'A model car moves in a straight line. Its velocity changes uniformly from +6 m/s to −6 m/s in 4 s. What distance does it travel?',['0 m','6 m','12 m','24 m'],'C','It turns after 2 s. Each triangular area on the velocity–time graph has magnitude 6 m. Distance is 6 + 6 = 12 m, even though the displacement is zero.');
  add(5,'A lift moves upwards at 3 m/s. It slows uniformly to rest in 2 s. What is its displacement in this time?',['1.5 m upwards','3 m upwards','6 m upwards','0 m'],'B','The average velocity is 1.5 m/s upwards over 2 s. The lift moves 3 m upwards.');
  add(9,'A 2 kg cart moves right at 3 m/s and catches up with a 1 kg cart moving right at 1.5 m/s. They stick together. With negligible external impulse, what is their final velocity?',['1.5 m/s right','2 m/s right','2.5 m/s right','4.5 m/s right'],'C','They share 7.5 kg m/s of momentum. Divide by the combined 3 kg to find 2.5 m/s to the right.');
  add(9,'A 50 kg skater and a 75 kg skater start at rest and push apart. The lighter skater moves east at 3 m/s. With negligible friction, how does the other move?',['2 m/s west','3 m/s west','4.5 m/s east','2 m/s east'],'A','The two momenta must sum to zero. To balance 150 kg m/s east, the heavier skater moves west at 150 ÷ 75 = 2 m/s.');
  add(18,'Light travels from a transparent medium of refractive index 2.0 towards air. What is the critical angle?',['15°','30°','45°','60°'],'B','At the critical angle the refracted ray runs along the surface. The sine of the angle is 1.0 ÷ 2.0, giving 30°.',1);
  add(18,'Light goes from air into transparent plastic of refractive index 1.5. If the sine of its angle of incidence is 0.60, what is the sine of its angle of refraction?',['0.30','0.40','0.60','0.90'],'B','Snell’s law gives 1.0 × 0.60 = 1.5 × sin r. The sine of the smaller angle is 0.40.');
  add(10,'A ball leaves a table horizontally. The same ball is launched at the same speed from four times the original height. Neglect air resistance. How does its horizontal range change?',['Stays the same','Doubles','Quadruples','Halves'],'B','The time to fall is proportional to the square root of the height. It doubles, so the horizontal distance doubles too.');
  add(8,'A crane raises a 100 kg load vertically at 2 m/s with no change in speed. Take g as 10 m/s². What is the useful power?',['200 W','500 W','1 kW','2 kW'],'D','The lifting force is 1,000 N. At 2 m/s the load gains 2,000 J of gravitational potential energy every second.');
  for (const group of ['motion','waves','elective']) {
    const {default:examples}=await import('./examples-'+group+'.mjs');
    for (const entry of examples) add(...entry);
  }
  add(21,'The open-circuit reading of a battery is 4.5 V. With a load drawing 0.60 A, the reading falls to 4.2 V. What is the internal resistance?',['0.18 Ω','0.50 Ω','7.0 Ω','7.5 Ω'],'B','The internal drop is 0.30 V. Divide by 0.60 A to get 0.50 Ω.','Terminal Voltage and Internal Resistance of a Battery','Numerical calculation');
  add(16,'In a double-slit experiment, the slit separation is halved. The wavelength and the distance to a far screen stay the same. What happens to the fringe spacing near the central maximum?',['It is halved.','It doubles.','It is unchanged.','It quadruples.'],'B','The fringe spacing is inversely proportional to slit separation.','Double-slit Interference and Diffraction Grating of Light','Algebraic & proportional reasoning');
  add(16,'A student changes from a red laser to a blue laser in a double-slit experiment, keeping the geometry fixed. What happens to the bright fringes near the centre?',['They move closer together.','They move further apart.','Their spacing is unchanged.','They disappear.'],'A','Blue light has a shorter wavelength. The fringe spacing decreases in proportion to the wavelength.','Double-slit Interference and Diffraction Grating of Light','Conceptual understanding');
  add(17,'A ray enters a periscope horizontally and is reflected downwards. The second plane mirror is parallel to the first. In which direction does the light leave the second mirror?',['In the original direction','Vertically upwards','Vertically downwards','Opposite to the original direction'],'A','Two reflections in parallel mirrors restore the original direction. The light leaves at a different height.','Two Mirrors and Periscopes','Conceptual understanding');
  add(17,'The top mirror of a periscope stays fixed. The bottom mirror turns through 5° in the plane of the ray diagram. By how much does the direction of the outgoing ray change?',['0°','2.5°','5°','10°'],'D','The incident ray is fixed. The normal turns by 5°, and the reflected ray turns twice as far.','Two Mirrors and Periscopes','Conceptual understanding');
  const example=addFlightPair(add,items);
  if(example.id!=='lab103')throw Error('Check paired example position');
  // A standalone synthetic exercise links the two trolley experiments.
  add(5,'A 5 kg trolley A moves right at 4 m/s. It slows uniformly at 2 m/s² for 1 s. It then collides with a 3 kg trolley B moving left at 2 m/s. They stick together. Ignore external impulse during the collision. How do they move immediately afterwards?',
    ['0.5 m/s to the left','0.5 m/s to the right','1.75 m/s to the right','2 m/s to the right'],'B',
    'Take right as positive.</p><p><b>1. Just before impact</b><br>A slows to 4 − 2 × 1 = +2 m/s. B travels at −2 m/s.</p><p><b>2. During the collision</b><br>Total momentum = 5 × 2 + 3 × (−2) = +4 kg m/s. This stays the same when the trolleys stick together.</p><p><b>3. After impact</b><br>Combined mass = 5 + 3 = 8 kg. The shared velocity is +4 ÷ 8 = +0.5 m/s. The positive sign means right.</p><p>Check both steps in the labs. On the velocity–time graph set the time to 1 s and acceleration to −2 m/s². In Collisions set the mass of A to 5 kg.',
    'Kinematics','Numerical calculation');
  const trolleys=items.at(-1);
  trolleys.chapters.push('9');
  trolleys.subtopics.push('Momentum & Collisions');
  put('sessions/two-trolleys',{uid:'p0',mode:'practice',title:'Two trolleys',questionIds:[trolleys.id],submitted:false});
  put('sessions/heat-transfer',{uid:'p0',mode:'practice',title:'Heat Transfer Processes',subtopic:'Heat Transfer Processes',questionIds:['lab32'],submitted:false});
  put('sessions/flight-pair',{uid:'p0',mode:'practice',title:'Projectile Motion',chapter:'10',questionIds:[example.id,'lab5','lab14'],submitted:false});
  const books=SYLLABUS.map(b=>({...b,chapters:b.chapters.filter(ch=>items.some(q=>q.chapters.includes(ch.id))).map(ch=>({...ch,subtopics:ch.subtopics.filter(s=>items.some(q=>q.subtopics.includes(s)))}))})).filter(b=>b.chapters.length);
  put("meta/questionIndex",{data:JSON.stringify(Object.fromEntries(items.map(q=>[q.id,{t:q.topic,c:q.chapters,s:q.subtopics,k:q.skills}])))});
  put('meta/topics',{topics:books.map(b=>b.en),books});
 }
 // Reading prompts and assignments use distinct examples.
 put('meta/explainCards',reasoning(SYLLABUS));
 // Keep example deadlines at 6 pm in Hong Kong, regardless of startup time.
 const schoolDay=Math.floor((now+8*3600000)/day)*day;
 const assignmentDue=offset=>Timestamp.fromMillis(schoolDay+offset*day+10*3600000);
 const assign=(id,title,ids,due,reveal)=>put('classes/demo/assignments/'+id,{title,questionIds:ids.map(i=>'lab'+i),dueAt:assignmentDue(due),reveal,createdAt:stamp(-5),createdBy:teacher.email});
 assign('flight','Flight & collisions',[1,2,3],1,'after_submit');
 assign('optics','Light at a boundary',[9,10,16],3,'manual');
 assign('warmup','Motion essentials',[5,6,8,7],-2,'after_due');
 for(let i=0;i<students.length;i++){
  fake.user=students[i];
  const submit=async(id,responses)=>callable(null,'submitAnswers')({classId:'demo',assignmentId:id,responses});
  await submit('warmup',{lab5:i%3?'C':'A',lab6:i%4?'C':'B',lab8:i%2?'A':'C',lab7:i%4?'C':'D'});
  const at=fake.store.get('attempts/warmup_p'+i);at.late=false;at.submittedAt=stamp(-3);
  if(i>0 && i<6)for(const qid of i<3?['lab5','lab8']:['lab5'])await callable(null,'toggleLike')({qid,like:true,attemptId:'warmup_p'+i});
  if(i!==0)await submit('flight',{lab1:i%4?'A':'B',lab2:i%3?'C':'D',lab3:i%2?'C':'D'});
 }
 // A previous correction that is ready to revisit, using the same marking path.
 fake.user=students[0];
 for (const [n,response] of [[9,'D'],[5,'B']]) {
   const id='past'+n;
   put('sessions/'+id,{uid:'p0',mode:'practice',title:'Motion: stopping distance',questionIds:['lab4'],submitted:false});
   await callable(null,'submitAnswers')({sessionId:id,responses:{lab4:response}});
   fake.store.get('attempts/practice_'+id).submittedAt=stamp(-n);
 }
 {
  for(const [i,qid,kind,note] of [
    [2,'lab5','explain','Why does changing the height affect the horizontal distance?'],
    [5,'lab5','explain','How would the flight time change?'],
    [1,'lab6','explain','Can we draw a momentum diagram first?'],
    [3,'lab8','error','Could the solution show the distances after one second and two seconds?']
  ]){
   fake.user=students[i];
   await callable(null,'sendFeedback')({attemptId:'warmup_p'+i,submittedAt:fake.store.get('attempts/warmup_p'+i).submittedAt.toMillis(),qid,kind,note,type:'solution'});
  }
  fake.user=students[0];
  put('sessions/power',{uid:'p0',mode:'practice',title:'Energy and electric circuits',questionIds:['lab11','lab30'],submitted:false});
  await callable(null,'submitAnswers')({sessionId:'power',responses:{lab11:'D',lab30:'D'}});
  fake.store.get('attempts/practice_power').submittedAt=stamp(-1.5);
  put('sessions/rays',{uid:'p0',mode:'practice',title:'Refraction and total internal reflection',questionIds:['lab21','lab22','lab19'],submitted:false});
  await callable(null,'submitAnswers')({sessionId:'rays',responses:{lab21:'A',lab22:'D',lab19:'A'}});
  fake.store.get('attempts/practice_rays').submittedAt=stamp(-1);
 }
 fake.user=null;
 return {teacher,student:students[0]};
}

// The optional lesson uses the same marking routine as the original sample
// assignments. Each fictional classmate submits once. Alex answers in the UI.
export async function submitClassmates(fake, callable, assignmentId) {
 const assignment = fake.store.get('classes/demo/assignments/' + assignmentId);
 const teacher = fake.user;
 const choices = ['AAACCCCCCBD', 'BBACCABCDDA', 'AAAACBBBBAD'];
 try {
  for (let i = 1; i < 12; i++) {
   const user = fake.store.get('users/p' + i);
   if (!user || !fake.store.get('classes/demo').studentEmails.includes(user.email)) continue;
   fake.user = user;
   const responses = Object.fromEntries(assignment.questionIds.map((qid, n) =>
    [qid, choices[n % choices.length][i - 1]]));
   await callable(null, 'submitAnswers')({classId:'demo', assignmentId, responses});
  }
 } finally {
  fake.user = teacher;
 }
}
