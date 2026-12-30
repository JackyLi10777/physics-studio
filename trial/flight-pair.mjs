export default function addFlightPair(add, items) {
  add(10,
    '<strong>Which ball lands first?</strong></p><p>Two balls leave the same ledge horizontally at the same time. Ignore air resistance.',
    ['Ball A', 'Ball B', 'Both at the same time', 'It depends on their masses'],
    'C',
    '<strong>They land together.</strong> Both balls start with zero vertical speed and fall through the same height under the same acceleration. Ball B travels twice as far horizontally.',
    'Projectile Motion', 'Conceptual understanding');
  return items.at(-1);
}
