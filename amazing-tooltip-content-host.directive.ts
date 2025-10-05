import {Directive, ElementRef, inject} from '@angular/core';

@Directive({
  selector: '[appAmazingTooltipContentHost]'
})
export class AmazingTooltipContentHostDirective {

  public readonly elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  public readonly nativeElement: HTMLElement = this.elementRef.nativeElement;

  constructor() {
  }
}
