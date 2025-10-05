import {Component, inject, viewChild} from '@angular/core';
import {AmazingTooltipContentHostDirective} from 'src/app/common/amazing-tooltip/amazing-tooltip-content-host.directive';
import {AMAZING_TOOLTIP_REF} from 'src/app/common/amazing-tooltip/amazing-tooltip-ref';

@Component({
  template: ''
})
export abstract class AmazingTooltipBaseComponent {

  public readonly tooltipRef = inject(AMAZING_TOOLTIP_REF);

  public readonly contentHost = viewChild(AmazingTooltipContentHostDirective);

  constructor() {
  }
}
