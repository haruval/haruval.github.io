// Valorant-exact view math. Pure module, no DOM.
//
// Sensitivity: Valorant turns the camera 0.07 degrees per mouse count per 1.0 of
// "Sensitivity: Aim", the same on both axes, with no smoothing or rounding.
// FOV: Valorant is locked to 103 degrees horizontal on a 16:9 frame,
// which is 2*atan(tan(51.5deg) * 9/16) = 70.5328 degrees vertical.

export const YAW_PER_COUNT = 0.07;
export const HFOV = 103;
export const ASPECT = 16 / 9;
export const PITCH_LIMIT = 89;

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export const VFOV = 2 * Math.atan(Math.tan((HFOV / 2) * D2R) / ASPECT) * R2D;

export const degPerCount = (sens) => YAW_PER_COUNT * sens;
export const countsPer360 = (sens) => 360 / degPerCount(sens);
export const cmPer360 = (sens, dpi) => (countsPer360(sens) / dpi) * 2.54;
export const sensFromCm360 = (cm, dpi) => 360 / (((cm / 2.54) * dpi) * YAW_PER_COUNT);
export const horizontalFov = (vfov, aspect) =>
  2 * Math.atan(Math.tan((vfov / 2) * D2R) * aspect) * R2D;

export class View {
  constructor() { this.reset(); }

  reset() {
    this.yaw = 0;      // degrees, positive = right
    this.pitch = 0;    // degrees, positive = up
    this.prevYaw = 0;  // where the view was at the previous simulated frame
    this.prevPitch = 0;
    this.counts = 0;   // signed raw counts since reset (x axis)
    this.countsAbs = 0;
  }

  applyCounts(dx, dy, sens, invertY = false) {
    const k = degPerCount(sens);
    this.yaw += dx * k;
    this.pitch += (invertY ? dy : -dy) * k;
    if (this.pitch > PITCH_LIMIT) this.pitch = PITCH_LIMIT;
    if (this.pitch < -PITCH_LIMIT) this.pitch = -PITCH_LIMIT;
    this.counts += dx;
    this.countsAbs += Math.hypot(dx, dy);
  }

  commit() { this.prevYaw = this.yaw; this.prevPitch = this.pitch; }

  dir(out = { x: 0, y: 0, z: 0 }, t = 1) {
    const yaw = this.prevYaw + (this.yaw - this.prevYaw) * t;
    const pitch = this.prevPitch + (this.pitch - this.prevPitch) * t;
    return dirFromAngles(yaw, pitch, out);
  }
}

export function dirFromAngles(yawDeg, pitchDeg, out = { x: 0, y: 0, z: 0 }) {
  const y = yawDeg * D2R, p = pitchDeg * D2R, c = Math.cos(p);
  out.x = Math.sin(y) * c;
  out.y = Math.sin(p);
  out.z = -Math.cos(y) * c;
  return out;
}

export function anglesFromPos(p) {
  return {
    yaw: Math.atan2(p.x, -p.z) * R2D,
    pitch: Math.atan2(p.y, Math.hypot(p.x, p.z)) * R2D,
  };
}
