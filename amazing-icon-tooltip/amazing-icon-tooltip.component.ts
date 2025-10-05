import {Component, input, signal} from '@angular/core';
import {AmazingTooltipBaseComponent} from 'src/app/common/amazing-tooltip/amazing-tooltip-base.component';
import {AmazingTooltipContentHostDirective} from 'src/app/common/amazing-tooltip/amazing-tooltip-content-host.directive';
import {MdiIconDirective} from 'src/app/common/directives/mdi-icon.directive';

@Component({
  selector: 'app-amazing-icon-tooltip',
  templateUrl: './amazing-icon-tooltip.component.html',
  styleUrls: ['./amazing-icon-tooltip.component.scss'],
  imports: [
    AmazingTooltipContentHostDirective,
    MdiIconDirective
  ],
  host: {
    class: 'amazing-tooltip'
  }
})
export class AmazingIconTooltipComponent extends AmazingTooltipBaseComponent {

  public icon = signal<string>('mdi-information-outline');
  public iconSize = input<string | number>(24);

  constructor() {
    super();
  }
}
