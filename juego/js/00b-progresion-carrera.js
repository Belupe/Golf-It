// Ajustes de carrera deterministas. No cambia la forma ni la semilla de los hoyos guardados.
const WORLD_RULES = [
  { name: 'Rebotes', gravity: 1, friction: 1, bounce: 1, jump: 1 },
  { name: 'Desniveles', gravity: 1.03, friction: 1, bounce: 1, jump: 1.02 },
  { name: 'Obstáculos móviles', gravity: 1, friction: 0.98, bounce: 1.02, jump: 1 },
  { name: 'Túneles', gravity: 1, friction: 1.02, bounce: 1, jump: 1 },
  { name: 'Dunas', gravity: 1, friction: 1.18, bounce: 0.98, jump: 1 },
  { name: 'Agua y puentes', gravity: 1, friction: 1, bounce: 1, jump: 1.03 },
  { name: 'Hielo', gravity: 1, friction: 0.72, bounce: 1.06, jump: 1 },
  { name: 'Calles estrechas', gravity: 1, friction: 1.04, bounce: 1, jump: 1 },
  { name: 'Cintas', gravity: 1, friction: 0.96, bounce: 1, jump: 1 },
  { name: 'Cascadas', gravity: 1.06, friction: 1, bounce: 1, jump: 1.04 },
  { name: 'Barro', gravity: 1, friction: 1.22, bounce: 0.98, jump: 1 },
  { name: 'Saltos', gravity: 0.96, friction: 1, bounce: 1, jump: 1.08 },
  { name: 'Corrientes', gravity: 1, friction: 1.08, bounce: 1, jump: 1 },
  { name: 'Aspas', gravity: 1, friction: 1, bounce: 1.04, jump: 1 },
  { name: 'Témpanos', gravity: 1, friction: 0.78, bounce: 1.03, jump: 1 },
  { name: 'Saltos con giro', gravity: 0.97, friction: 1, bounce: 1, jump: 1.07 },
  { name: 'Rastrillos', gravity: 1, friction: 1.02, bounce: 1.02, jump: 1 },
  { name: 'Imanes', gravity: 1, friction: 0.94, bounce: 1, jump: 1 },
  { name: 'Gravedad lunar', gravity: 0.62, friction: 1, bounce: 1, jump: 1.18 },
  { name: 'Agujeros negros', gravity: 0.78, friction: 0.9, bounce: 1, jump: 1.1 }
];

function applyCareerProgression(course, n) {
  if (!course || !Number.isInteger(n) || n < 1 || n > G.TOTAL) return course;
  const world = Math.floor((n - 1) / G.PER_WORLD);
  const fieldInWorld = Math.floor(((n - 1) % G.PER_WORLD) / G.PER_CAMPO);
  const rule = WORLD_RULES[world] || WORLD_RULES[0];
  const difficulty = 1 + world * 0.006 + fieldInWorld * 0.018;
  course.progression = {
    world: world + 1,
    field: Math.floor((n - 1) / G.PER_CAMPO) + 1,
    difficulty,
    name: rule.name
  };
  course.physics = {
    gravity: rule.gravity,
    friction: rule.friction,
    bounce: rule.bounce,
    jump: rule.jump
  };
  for (const block of course.blocks || []) {
    if (block.mover) block.mover.speed *= difficulty;
    if (block.door) block.door.speed *= difficulty;
  }
  for (const item of [...(course.spinners || []), ...(course.plats || []), ...(course.critters || [])]) {
    if (Number.isFinite(item.speed)) item.speed *= difficulty;
  }
  return course;
}
