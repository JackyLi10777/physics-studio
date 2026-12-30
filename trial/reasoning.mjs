// Original short reasoning prompts for the local trial.
const prompts = [
 [1,'Heat transfer','Why does a metal handle feel colder than a wooden one in the same room?', 'Both handles can be at the same temperature. Metal conducts heat away from a warm hand faster, so the skin cools more quickly.', 'Distinguish the initial temperature from the rate of energy transfer.'],
 [2,'Fair testing','A block is heated electrically. A student calculates its specific heat capacity from the electrical energy supplied. Why does insulation make the result more reliable?', 'Insulation reduces energy transfer to the surroundings. A larger fraction of the supplied energy heats the block, reducing the overestimate of its specific heat capacity.', 'Relate the energy measured to the energy gained by the block.'],
 [5,'Graphs','A velocity–time graph crosses the time axis. Why might the total distance be much larger than the magnitude of the displacement?', 'The object reverses direction. The areas on opposite sides of the axis cancel in the displacement but their magnitudes add in the distance.', 'A negative velocity indicates direction. It does not imply decreasing speed.'],
 [8,'Work and energy','A cyclist coasts downhill at a constant speed. Where does the gravitational potential energy go?', 'The kinetic energy is constant. Work against air resistance and friction transfers energy to the surroundings, mainly as thermal energy.', 'The downhill component of weight balances the resistive forces.'],
 [9,'Momentum','An egg is dropped onto a soft cushion and stops without bouncing. Why is the average impact force smaller than on a hard floor at the same impact speed?', 'The momentum change is the same. The cushion extends the stopping time, reducing the average net force and therefore the average contact force.', 'Compare the same initial and final velocities.'],
 [9,'Momentum','Why can two stationary skaters push apart and both gain kinetic energy without changing their total momentum?', 'With negligible external horizontal impulse their momenta remain equal and opposite. Chemical energy in their muscles supplies the kinetic energy.', 'Momentum is a vector. Kinetic energy is a scalar.'],
 [10,'Independent motion','A ball is dropped as another is projected horizontally from the same height. Why do they reach level ground together when air resistance is negligible?', 'Both have zero initial vertical velocity and the same vertical acceleration. Their vertical displacements are therefore equal at every instant.', 'The launch speeds alone cannot determine the time of flight.'],
 [17,'Plane mirrors','Why can two people looking at a plane mirror from different points locate the same virtual image of a small lamp?', 'Different rays enter their eyes, but the reflected rays appear to diverge from the same point behind the mirror. This point is as far behind the mirror as the lamp is in front.', 'A virtual image is located by extending reflected rays backwards.'],
 [18,'Refraction','Light enters glass from air. Why does its wavelength decrease despite its colour remaining unchanged?', 'The frequency stays the same at the boundary. Since the speed falls in glass, the distance travelled in one cycle is shorter.', 'Use wave speed = frequency × wavelength.'],
 [21,'Circuits','An ideal voltmeter reads 3.0 V across a cell before a lamp is connected and 2.6 V when it is lit. Explain the change.', 'Under load a current flows through the internal resistance of the cell. The internal voltage drop is 0.4 V, leaving 2.6 V across the lamp.', 'Compare the terminal voltage with the open-circuit reading.'],
 [26,'Random decay','A detector is kept at a fixed distance from a long-lived radioactive source. Why do readings vary from minute to minute?', 'Individual decays occur at random. The expected count per minute can stay nearly constant even though the actual number of decays fluctuates.', 'Longer counting intervals usually reduce the fractional uncertainty.'],
 ['A3','Orbital motion','A satellite travels at constant speed in a circular orbit. Why is its acceleration non-zero?', 'The direction of its velocity changes continuously. Gravity supplies the inward force needed for this change.', 'Constant speed does not mean constant velocity.'],
 ['W1','Photoelectric effect','Why does brighter monochromatic light still fail to release electrons from a clean metal when its frequency is below the threshold?', 'At fixed frequency each photon has the same energy. More photons arrive per second but a single photon still carries less energy than the work function.', 'Assume ordinary intensities where one photon interacts with one electron.'],
];
export function reasoning(syllabus) {
 const cards=prompts.map(([chapter,pattern,question,answer,note],i)=>{
   const book=syllabus.find(b=>b.chapters.some(c=>c.id===String(chapter)));
   const c=book.chapters.find(c=>c.id===String(chapter));
   return {id:'reason'+(i+1),order:i+1,year:'Sample',qref:'Q'+(i+1),marks:2,pattern,context:'',topic:book.en,
     questionHtml:'<p>'+question+'</p>',answerHtml:'<p>'+answer+'</p>',chapter:c.id,chapterNo:c.no,book:book.book,
     chapterEn:c.en,notesHtml:'<p>'+note+'</p>',examinerHtml:''};
 });
 const books=syllabus.map(b=>({...b,chapters:b.chapters.filter(c=>cards.some(x=>x.chapter===c.id))})).filter(b=>b.chapters.length);
 return {cards,books,topics:books.map(b=>b.en)};
}
