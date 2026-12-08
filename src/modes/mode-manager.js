export class ModeManager {
  constructor() {
    this.modes = {};
    this.current = null;
    this.onChange = null;
  }

  register(name, mode) {
    this.modes[name] = mode;
  }

  setChangeCallback(fn) {
    this.onChange = fn;
  }

  switchTo(name) {
    if (!this.modes[name] || this.current === name) return false;
    if (this.current && this.modes[this.current]) {
      this.modes[this.current].setVisible(false);
    }
    this.current = name;
    this.modes[name].setVisible(true);
    if (this.onChange) this.onChange(name, this.modes[name]);
    return true;
  }

  update(daysSinceJ2000, dt, elapsed) {
    const mode = this.modes[this.current];
    if (mode && mode.update) mode.update(daysSinceJ2000, dt, elapsed);
  }

  getPickables() {
    const mode = this.modes[this.current];
    return (mode && mode.pickables) || [];
  }

  toggleGravity() {
    const mode = this.modes[this.current];
    if (mode && mode.toggleGravity) return mode.toggleGravity();
    return false;
  }

  reset() {
    Object.values(this.modes).forEach(m => { if (m.reset) m.reset(); });
  }
}
