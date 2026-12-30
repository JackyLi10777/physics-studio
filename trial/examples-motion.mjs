export default [
  [1, 'A paddle stirs water in a thermally insulated vessel. After stirring stops, the water settles at a slightly higher temperature. How did it gain internal energy?',
    ['Heat entered through the walls.', 'The paddle did work on the water.', 'The water did work on the paddle.', 'The water gained mass.'], 'B',
    'The paddle transfers energy mechanically. Viscous forces dissipate the bulk motion, increasing the internal energy of the water.', 0, 'Conceptual understanding'],

  [1, 'A student compares heat loss by radiation from two identical copper cans of hot water. Which change best isolates the effect of the outer surface finish?',
    ['Put one can in a draught.', 'Remove the lid from one can.', 'Fill one can with twice as much water.', 'Use a matt black finish on one can and a polished finish on the other.'], 'D',
    'Keep the water mass, starting temperature, lids and surroundings the same. A matt black surface is a better emitter of thermal radiation than polished copper.', 1, 'Experimental skills'],

  [2, 'Identical heaters supply equal energy to two insulated blocks. Ignore the heat capacities of the heaters. What is the ratio $c_P:c_Q$ of the specific heat capacities?<table><caption>Heating results</caption><thead><tr><th scope="col">Block</th><th scope="col">Mass (kg)</th><th scope="col">Rise (K)</th></tr></thead><tbody><tr><th scope="row">P</th><td>0.50</td><td>12</td></tr><tr><th scope="row">Q</th><td>1.50</td><td>8</td></tr></tbody></table>',
    ['2 : 1', '1 : 2', '3 : 1', '2 : 3'], 'A',
    'For equal energy inputs, $mc\\Delta T$ is the same. Hence $c_P/c_Q=(1.50\\times8)/(0.50\\times12)=2$.', 0, 'Graph & data analysis'],

  [2, 'To measure the specific heat capacity of a metal block, a student uses the electrical energy supplied to a heater in the block. Some energy escapes to the room. How does ignoring this loss affect the calculated value?',
    ['It is too small.', 'It is unchanged.', 'It is too large.', 'The sign of the error depends on the mass.'], 'C',
    'The measured temperature rise is smaller than it would be without loss. Dividing the full electrical input by $m\\Delta T$ overestimates the specific heat capacity.', 0, 'Experimental skills'],

  [3, 'Two funnels contain crushed ice at 0 °C. In five minutes, 32 g of ice melts in the heated funnel and 8 g melts in the unheated one. Both gain heat from the room at the same rate. The heater supplies 8.0 kJ. Estimate the specific latent heat of fusion of ice.',
    ['200 kJ/kg', '250 kJ/kg', '330 kJ/kg', '1 000 kJ/kg'], 'C',
    'Subtract the mass melted by the surroundings. The heater melts 0.024 kg, so $L=8.0/0.024\\approx333$ kJ/kg.', 0, 'Multi-step problem solving'],

  [3, 'Pure ice and water are in equilibrium at 0 °C at normal atmospheric pressure. A heater melts some of the ice. What happens to the temperature and internal energy of the mixture while both phases remain?',
    ['Temperature stays constant and internal energy increases.', 'Both increase.', 'Both stay constant.', 'Temperature increases and internal energy stays constant.'], 'A',
    'Melting increases the molecular potential energy. The temperature stays at the melting point until all the ice has melted.', 0, 'Conceptual understanding'],

  [4, 'A sealed rigid flask contains an ideal gas at 27 °C and an absolute pressure of 100 kPa. What is its pressure at 87 °C?',
    ['69 kPa', '100 kPa', '322 kPa', '120 kPa'], 'D',
    'At constant volume, pressure is proportional to absolute temperature. The new pressure is $100\\times360/300=120$ kPa.', 0, 'Numerical calculation'],

  [4, 'A syringe traps a fixed mass of air. After each compression the air returns to room temperature. A constant volume of air in the connecting tube is missing from the syringe readings. What is that volume?<table><caption>Air at room temperature</caption><thead><tr><th scope="col">Absolute pressure (kPa)</th><th scope="col">Syringe reading (cm³)</th></tr></thead><tbody><tr><td>100</td><td>45</td></tr><tr><td>200</td><td>20</td></tr></tbody></table>',
    ['2.5 cm³', '5 cm³', '10 cm³', '25 cm³'], 'B',
    'Include the tube volume $x$ in both readings. Boyle’s law gives $100(45+x)=200(20+x)$, so $x=5$ cm³.', 0, 'Graph & data analysis'],

  [4, 'An ideal gas is heated in a sealed rigid container. How do the collision rate at the walls and the mean impulse per collision change?',
    ['Both increase.', 'Only the collision rate increases.', 'Only the mean impulse increases.', 'Both stay constant.'], 'A',
    'Faster molecules reach the walls more frequently. On average, they also undergo a greater change in momentum normal to the wall on rebound.', 1, 'Conceptual understanding'],

  [6, 'A book rests on a horizontal shelf. Which force forms a Newton’s third-law pair with the upward force of the shelf on the book?',
    ['The weight of the book', 'The weight of the shelf', 'The downward force of the book on the shelf', 'The attraction of the book on the Earth'], 'C',
    'The pair comes from one contact interaction. The shelf pushes the book upwards and the book pushes the shelf downwards.', 0, 'Conceptual understanding'],

  [6, 'A 50 kg student stands on a force scale in a lift moving downwards. The lift slows at 2 m/s². Take $g=10$ m/s². What does the scale read?',
    ['400 N', '600 N', '500 N', '100 N'], 'B',
    'The lift accelerates upwards as it slows. The contact force $N$ satisfies $N-500=50\\times2$, so $N=600$ N.', 1, 'Numerical calculation'],

  [7, 'Two horizontal forces act on a ring, 6 N east and 8 N north. Which third force would balance them?',
    ['2 N south', '10 N north-east', '14 N south-west', '10 N at 53° south of west'], 'D',
    'The balancing force has components 6 N west and 8 N south. Its magnitude is $\\sqrt{6^2+8^2}=10$ N and its angle from west is $\\tan^{-1}(8/6)\\approx53°$.', 0, 'Multi-step problem solving'],

  [7, 'A block slides up a smooth plane inclined at 30° to the horizontal. What is its acceleration at the instant it stops before sliding back down? Take $g=10$ m/s².',
    ['Zero', '5 m/s² down the plane', '5 m/s² up the plane', '10 m/s² vertically downwards'], 'B',
    'The speed is momentarily zero, but the component of weight along the plane remains. The acceleration is $g\\sin30°=5$ m/s² down the plane.', 1, 'Conceptual understanding'],

  [7, 'A 3 kg trolley on a smooth horizontal bench is connected to a hanging 2 kg mass by a light, taut string over a smooth, light pulley. The string pulls the trolley horizontally. Take $g=10$ m/s². What is the tension after release?',
    ['12 N', '8 N', '20 N', '30 N'], 'A',
    'The hanging weight accelerates both masses at $20/(3+2)=4$ m/s². The tension alone accelerates the trolley, so $T=3\\times4=12$ N.', 2, 'Multi-step problem solving'],

  [7, 'A uniform metre rule balances horizontally on a pivot at the 40 cm mark. A 1.5 N weight hangs at the 20 cm mark. What is the weight of the rule?',
    ['0.6 N', '0.75 N', '1.5 N', '3.0 N'], 'D',
    'The rule’s weight acts at 50 cm. Balance moments about the pivot using distances from 40 cm. Then $1.5\\times20=W\\times10$, giving $W=3.0$ N.', 3, 'Numerical calculation'],

  [11, 'A coin rotates with a horizontal turntable without slipping. Which force provides its centripetal acceleration?',
    ['Weight', 'Normal reaction', 'Static friction towards the centre', 'Static friction along the direction of motion'], 'C',
    'Weight and normal reaction balance vertically. Static friction is the horizontal force that continually changes the direction of the coin’s velocity.', 0, 'Conceptual understanding'],

  [11, 'A runner completes one lap of a circular track of radius 20 m in 40 s at constant speed. What is the magnitude of the average velocity over the first half-lap?',
    ['0 m/s', '1.0 m/s', '3.1 m/s', '2.0 m/s'], 'D',
    'The displacement across a half-lap is one diameter, 40 m. The time is 20 s, so the magnitude of the average velocity is $40/20=2.0$ m/s.', 0, 'Multi-step problem solving'],

  [11, 'Two beads are fixed to the same rotating disc at distances $r$ and $3r$ from its axis. The disc rotates at a steady rate. How does the outer bead’s centripetal acceleration compare with the inner bead’s?',
    ['One third as large', 'Three times as large', 'Nine times as large', 'The same'], 'B',
    'Both beads have the same angular speed $\\omega$. Since $a=\\omega^2r$, tripling the radius triples the acceleration.', 0, 'Algebraic & proportional reasoning'],

  [12, 'A planet has four times the mass of the Earth and twice its radius. Treat both as uniform spheres and neglect rotation. How does the surface gravitational field strength compare with that on Earth?',
    ['The same', 'Twice as large', 'Four times as large', 'Half as large'], 'A',
    'Surface field strength is $GM/R^2$. The mass factor of 4 cancels the squared radius factor of $2^2$.', 0, 'Algebraic & proportional reasoning'],

  [12, 'A satellite circles a planet in 3 hours. A second satellite moves in a circular orbit at four times the orbital radius around the same planet. What is its period?',
    ['6 hours', '12 hours', '24 hours', '48 hours'], 'C',
    'Gravity provides the centripetal force, giving $T^2=4\\pi^2r^3/(GM)$. The period increases by a factor of $4^{3/2}=8$, so it is 24 hours.', 0, 'Algebraic & proportional reasoning'],
];
