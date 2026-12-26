// Yaradılmış personajların şəhər küçələrində real 3D insan kimi göstərilməsi.
import { Human } from './human.js';
import { assets } from './editor.js';

export class Cast {
  constructor(world) { this.w = world; this.men = new Map(); this.skip = world.life.skip = new Set(); this.specs = {}; }
  async load(specs, ver) { this.specs = specs; for (const [i, m] of this.men) { if (!specs[i]) { m.h.dispose(); this.men.delete(i); this.skip.delete(+i); } else if (JSON.stringify(specs[i]) !== m.key) { m.key = JSON.stringify(specs[i]); m.h.set(specs[i]); } } if (!Object.keys(specs).length || this.lib) return; try { this.lib = (await assets(ver)).lib; } catch (e) { console.error(e); } }
  clear() { for (const m of this.men.values()) m.h.dispose(); this.men.clear(); this.skip.clear(); this.specs = {}; }
  update(dt, moving) {
    if (!this.lib) return; const c = this.w.camera, q = this.w.quality, cap = q === 'low' ? 2 : q === 'high' ? 8 : 4, near = [];
    if (this.w.cam.dist < 190) for (const p of this.w.life.walkers) if (this.specs[p.id] && p.x !== undefined) { const d = Math.hypot(p.x - c.position.x, c.position.y, p.z - c.position.z); if (d < 210) near.push([d, p]); } near.sort((a, b) => a[0] - b[0]); const on = new Set(), seen = new Set(); for (const [, p] of near) { if (seen.has(p.id)) continue; seen.add(p.id); if (on.size >= cap) break; on.add(String(p.id)); let m = this.men.get(String(p.id)); if (!m) { const h = new Human(this.lib, { low: 1 }); h.group.scale.setScalar(1.28); this.w.scene.add(h.group); m = { h, key: JSON.stringify(this.specs[p.id]) }; h.group.visible = false; h.set(this.specs[p.id]).catch((e) => console.error(e)); this.men.set(String(p.id), m); } m.p = p; }
    for (const [i, m] of this.men) { const show = on.has(i) && m.h.ready; m.h.group.visible = show; if (show) { this.skip.add(+i); m.h.mode = moving ? 'walk' : 'idle'; m.h.pace = 5.2; m.h.group.position.set(m.p.x, 0.16, m.p.z); m.h.group.rotation.y = m.p.r || 0; m.h.update(moving ? dt : dt * 0.6); } else this.skip.delete(+i); }
  }
}
