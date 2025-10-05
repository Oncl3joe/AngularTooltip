import {ConnectedPosition, Overlay, OverlayPositionBuilder, OverlayRef} from '@angular/cdk/overlay';
import {ComponentPortal} from '@angular/cdk/portal';
import {ComponentRef, Directive, ElementRef, HostListener, inject, Injector, input, NgZone, OnDestroy, TemplateRef, Type, ViewContainerRef} from '@angular/core';
import {AmazingDefaultTooltipComponent} from 'src/app/common/amazing-tooltip/amazing-default-tooltip/amazing-default-tooltip.component';
import {AmazingTooltipBaseComponent} from 'src/app/common/amazing-tooltip/amazing-tooltip-base.component';
import {AmazingTooltipContentHostDirective} from 'src/app/common/amazing-tooltip/amazing-tooltip-content-host.directive';
import {AMAZING_TOOLTIP_REF, AmazingTooltipRef} from 'src/app/common/amazing-tooltip/amazing-tooltip-ref';
import {AmazingTooltipRegistry} from 'src/app/common/amazing-tooltip/amazing-tooltip-registry';

@Directive({
  selector: '[appAmazingTooltip]'
})
export class AmazingTooltipDirective implements OnDestroy {

  private readonly elementRef = inject(ElementRef);
  private readonly overlay = inject(Overlay);
  private readonly overlayPositionBuilder = inject(OverlayPositionBuilder);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly ngZone = inject(NgZone);
  private readonly injector = inject(Injector);
  private readonly tooltipRegistry = inject(AmazingTooltipRegistry);

  private overlayRef?: OverlayRef;
  private componentRef?: ComponentRef<AmazingTooltipBaseComponent>;

  private openTimeout?: any;
  private closeTimeout?: any;

  public tooltipText = input<string | null>(null);
  public tooltipTemplate = input<TemplateRef<any> | null>(null);
  public tooltipComponent = input<Type<AmazingTooltipBaseComponent> | string>(AmazingDefaultTooltipComponent);
  public tooltipData = input<any>({});
  public tooltipTemplateContext = input<any>({});
  public tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  public tooltipOffset = input<number>(8);
  public tooltipKeepVisibleOnHover = input<boolean>(false);

  public tooltipOpenDelay = input<number, string | number>(0, {
    transform: (value: string | number) => {
      if (typeof value === 'number') {
        return value;
      } else {
        const parsedValue = parseInt(value);

        if (isNaN(parsedValue)) {
          return 0;
        } else {
          return parsedValue;
        }
      }
    }
  });

  public tooltipCloseDelay = input<number, string | number>(0, {
    transform: (value: string | number) => {
      if (typeof value === 'number') {
        return value;
      } else {
        const parsedValue = parseInt(value);

        if (isNaN(parsedValue)) {
          return 0;
        } else {
          return parsedValue;
        }
      }
    }
  });

  constructor() {
  }

  ngOnDestroy(): void {
    this.clearOpenDelay();
    this.clearCloseDelay();

    if (this.overlayRef) {
      this.overlayRef.dispose();
    }
  }

  @HostListener('mouseenter')
  private onMouseEnter(): void {
    this.clearCloseDelay();
    this.clearOpenDelay();

    const delay = this.tooltipOpenDelay();

    if (delay > 0) {
      this.openTimeout = setTimeout(() => {
        this.show();
        this.clearOpenDelay();
      }, delay);
    } else {
      this.show();
    }
  }

  @HostListener('mouseleave')
  private onMouseLeave(): void {
    this.clearOpenDelay();
    this.closeTooltip();
  }

  private show(): void {
    if (!this.hasContent()) {
      return;
    }

    this.createOverlay();
    this.attachContent();

    if (this.tooltipKeepVisibleOnHover()) {
      this.attachTooltipHoverListeners();
    }
  }

  private hide(): void {
    if (this.overlayRef?.hasAttached()) {
      this.overlayRef.detach();
    }

    this.componentRef = undefined;
  }

  private closeTooltip(): void {
    if (!this.overlayRef?.hasAttached()) {
      return;
    }

    this.clearCloseDelay();

    const delay = this.tooltipCloseDelay();

    if (delay > 0) {
      this.closeTimeout = setTimeout(() => {
        this.hide();
        this.clearCloseDelay();
      }, delay);
    } else {
      this.hide();
    }
  }

  private clearOpenDelay(): void {
    if (this.openTimeout) {
      clearTimeout(this.openTimeout);
      this.openTimeout = undefined;
    }
  }

  private clearCloseDelay(): void {
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = undefined;
    }
  }

  private hasContent(): boolean {
    return this.tooltipTemplate() != null || this.tooltipComponent() != null;
  }

  private attachContent(): void {
    if (this.tooltipTemplate() != null) {
      this.attachTemplateTooltip();
    } else {
      this.attachComponentTooltip();
    }
  }

  private attachTooltipHoverListeners(): void {
    if (!this.overlayRef) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const overlayElement = this.overlayRef!.overlayElement;

      overlayElement.addEventListener('mouseenter', () => {
        this.clearCloseDelay();
      });

      overlayElement.addEventListener('mouseleave', () => {
        this.closeTooltip();
      });
    });
  }

  private createTooltipInjector(): Injector {
    const tooltipRef = new AmazingTooltipRef(
      this.tooltipData()
    );

    return Injector.create({
      parent: this.injector,
      providers: [
        {
          provide: AMAZING_TOOLTIP_REF,
          useValue: tooltipRef
        }
      ]
    });
  }

  private resolveComponent(): Type<AmazingTooltipBaseComponent> {
    const component = this.tooltipComponent();

    if (typeof component !== 'string') {
      return component;
    }

    const resolvedComponent = this.tooltipRegistry.get(component);

    if (!resolvedComponent) {
      console.warn(`AmazingTooltip: Component "${component}" not found in registry. Using default component.`);
      return AmazingDefaultTooltipComponent;
    }

    return resolvedComponent;
  }

  private attachComponentTooltip(): void {
    const customInjector = this.createTooltipInjector();
    const resolvedComponent = this.resolveComponent();
    const containerPortal = new ComponentPortal(resolvedComponent, null, customInjector);
    this.componentRef = this.overlayRef!.attach(containerPortal) as ComponentRef<AmazingTooltipBaseComponent>;

    const contentHost = this.componentRef.instance.contentHost();

    if (contentHost && this.tooltipText()) {
      contentHost.nativeElement.textContent = this.tooltipText()!;
    }
  }

  private attachTemplateTooltip(): void {
    const customInjector = this.createTooltipInjector();
    const resolvedComponent = this.resolveComponent();
    const containerPortal = new ComponentPortal(resolvedComponent, null, customInjector);
    this.componentRef = this.overlayRef!.attach(containerPortal) as ComponentRef<AmazingTooltipBaseComponent>;

    const contentHost = this.componentRef.instance.contentHost();

    if (contentHost) {
      const containerElement = contentHost.nativeElement;
      const viewRef = this.viewContainerRef.createEmbeddedView(this.tooltipTemplate()!, {$implicit: this.tooltipTemplateContext()});
      viewRef.rootNodes.forEach(node => containerElement.appendChild(node));
    }
  }

  private createOverlay(): void {
    if (this.overlayRef) {
      return;
    }

    const positionStrategy = this.overlayPositionBuilder
      .flexibleConnectedTo(this.elementRef)
      .withPositions(this.getPositions())
      .withPush(true)
      .withViewportMargin(this.tooltipOffset())
      .withFlexibleDimensions(false);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition()
    });
  }

  private getPositions(): ConnectedPosition[] {
    const offset = this.tooltipOffset();

    const positionMap: Record<string, ConnectedPosition[]> = {
      top: [
        {
          originX: 'center',
          originY: 'top',
          overlayX: 'center',
          overlayY: 'bottom',
          offsetY: -offset
        },
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'top',
          offsetY: offset
        }
      ],
      bottom: [
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'top',
          offsetY: offset
        },
        {
          originX: 'center',
          originY: 'top',
          overlayX: 'center',
          overlayY: 'bottom',
          offsetY: -offset
        }
      ],
      left: [
        {
          originX: 'start',
          originY: 'center',
          overlayX: 'end',
          overlayY: 'center',
          offsetX: -offset
        },
        {
          originX: 'end',
          originY: 'center',
          overlayX: 'start',
          overlayY: 'center',
          offsetX: offset
        }
      ],
      right: [
        {
          originX: 'end',
          originY: 'center',
          overlayX: 'start',
          overlayY: 'center',
          offsetX: offset
        },
        {
          originX: 'start',
          originY: 'center',
          overlayX: 'end',
          overlayY: 'center',
          offsetX: -offset
        }
      ]
    };

    return positionMap[this.tooltipPosition()] || positionMap['top'];
  }
}
