import {Component} from '@angular/core';
import {AmazingTooltipBaseComponent} from 'src/app/common/amazing-tooltip/amazing-tooltip-base.component';
import {AmazingTooltipContentHostDirective} from 'src/app/common/amazing-tooltip/amazing-tooltip-content-host.directive';

@Component({
  selector: 'app-amazing-default-tooltip',
  templateUrl: './amazing-default-tooltip.component.html',
  styleUrls: ['./amazing-default-tooltip.component.scss'],
  imports: [
    AmazingTooltipContentHostDirective
  ],
  host: {
    class: 'amazing-tooltip'
  }
})
export class AmazingDefaultTooltipComponent extends AmazingTooltipBaseComponent {

  constructor() {
    super();
  }
}
