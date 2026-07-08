export interface ModelInfo {
  name: string;
  enabled: boolean;
  active: boolean;
}

/**
 * Runtime registry of available models. Models can be toggled on/off and one
 * enabled model is active. Replacing the provider does not affect this layer.
 */
export class ModelService {
  private readonly available: string[];
  private readonly enabled: Set<string>;
  private active: string;
  private readonly listeners: Array<(active: string) => void> = [];

  constructor(models: string[], active: string) {
    this.available = [...models];
    this.enabled = new Set(models);
    this.active = this.enabled.has(active) ? active : models[0]!;
  }

  /** Subscribe to active-model changes (e.g. to sync the provider). */
  onActiveChange(cb: (active: string) => void): void {
    this.listeners.push(cb);
  }

  listModels(): ModelInfo[] {
    return this.available.map((name) => ({
      name,
      enabled: this.enabled.has(name),
      active: name === this.active,
    }));
  }

  getActive(): string {
    return this.active;
  }

  setEnabled(name: string, enabled: boolean): void {
    if (!this.available.includes(name)) {
      throw new Error(`Unknown model: ${name}`);
    }
    if (!enabled && name === this.active) {
      const next = this.available.find((m) => m !== name && this.enabled.has(m));
      if (!next) {
        throw new Error("Cannot disable the only enabled model.");
      }
      this.setActive(next);
    }
    if (enabled) {
      this.enabled.add(name);
    } else {
      this.enabled.delete(name);
    }
  }

  setActive(name: string): void {
    if (!this.available.includes(name)) {
      throw new Error(`Unknown model: ${name}`);
    }
    if (!this.enabled.has(name)) {
      throw new Error(`Model "${name}" is disabled. Enable it first.`);
    }
    this.active = name;
    this.listeners.forEach((cb) => cb(name));
  }
}
