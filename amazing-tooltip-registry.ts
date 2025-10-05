import {Injectable, Type} from '@angular/core';
import {AmazingDefaultTooltipComponent} from 'src/app/common/amazing-tooltip/amazing-default-tooltip/amazing-default-tooltip.component';
import {AmazingIconTooltipComponent} from 'src/app/common/amazing-tooltip/amazing-icon-tooltip/amazing-icon-tooltip.component';
import {AmazingTooltipBaseComponent} from 'src/app/common/amazing-tooltip/amazing-tooltip-base.component';

@Injectable({
  providedIn: 'root'
})
export class AmazingTooltipRegistry {

  private components = new Map<string, Type<AmazingTooltipBaseComponent>>();

  constructor() {
    this.register('default', AmazingDefaultTooltipComponent);
    this.register('icon', AmazingIconTooltipComponent);
  }

  public register(identifier: string, component: Type<AmazingTooltipBaseComponent>): void {
    this.components.set(identifier, component);
  }

  public registerBatch(components: Record<string, Type<AmazingTooltipBaseComponent>>): void {
    Object.entries(components).forEach(([identifier, component]) => {
      this.register(identifier, component);
    });
  }

  public get(identifier: string): Type<AmazingTooltipBaseComponent> | undefined {
    return this.components.get(identifier);
  }

  public has(identifier: string): boolean {
    return this.components.has(identifier);
  }

  public unregister(identifier: string): boolean {
    return this.components.delete(identifier);
  }

  public clear(): void {
    this.components.clear();
  }

  public getRegisteredIdentifiers(): string[] {
    return Array.from(this.components.keys());
  }
}
