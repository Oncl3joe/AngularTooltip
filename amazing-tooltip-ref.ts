import {InjectionToken} from '@angular/core';

export class AmazingTooltipRef {
  constructor(
    public data: any
  ) {
  }
}

export const AMAZING_TOOLTIP_REF = new InjectionToken<AmazingTooltipRef>('AMAZING_TOOLTIP_REF');
