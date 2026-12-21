// The two Director engines (verbatim from the director skill; see Appendix E). They attach MOTION and SOUND to globalThis.
import './motion.js';
import './sound.js';
export const MOTION = globalThis.MOTION;
export const SOUND = globalThis.SOUND;
