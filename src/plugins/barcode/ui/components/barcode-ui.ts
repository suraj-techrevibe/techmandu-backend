import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import {
  FormInputComponent,
  SharedModule,
  StringCustomFieldConfig,
} from '@vendure/admin-ui/core';
import { Subscription } from 'rxjs';
import JsBarcode from 'jsbarcode';

@Component({
  selector: 'variant-serial-code-control',
  standalone: true,
  imports: [SharedModule],
  template: `
    <div style="max-width: 480px;">
      <!-- Label + input -->
      <label class="clr-control-label" style="font-weight: 500;">
        {{ config?.label?.[0]?.value || 'Variant Serial Code' }}
      </label>

      <div class="clr-control-container" style="margin-bottom: 0.75rem;">
        <input
          class="form-control"
          [formControl]="formControl"
          [readonly]="readonly"
          placeholder="Enter variant serial code"
        />
      </div>

      <!-- Barcode preview -->
      <div
        *ngIf="formControl?.value; else noCode"
        style="
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 0.75rem;
          margin-bottom: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        "
      >
        <div style="font-size: 0.85rem; color: #6b7280;">
          Barcode preview for:
          <strong>{{ formControl.value }}</strong>
        </div>

        <div style="overflow-x: auto; padding-bottom: 0.25rem;">
          <svg #barcodeSvg></svg>
        </div>

        <button
  type="button"
  class="btn btn-sm btn-primary"
  (click)="downloadBarcode()"
  style="display: flex; justify-content: center; align-items: center; width: 100%;"
>
  Download barcode (SVG)
</button>
      </div>

      <!-- Empty state -->
      <ng-template #noCode>
        <div
          style="
            font-size: 0.85rem;
            color: #9ca3af;
            border: 1px dashed #e5e7eb;
            border-radius: 0.5rem;
            padding: 0.75rem;
          "
        >
          No serial code yet. Enter a value to see the barcode preview.
        </div>
      </ng-template>
    </div>
  `,
})
export class VariantSerialCodeControlComponent
  implements
  FormInputComponent<StringCustomFieldConfig>,
  OnInit,
  AfterViewInit,
  OnDestroy {
  readonly!: boolean;
  formControl!: FormControl;
  config!: StringCustomFieldConfig;

  // Non-null assertion so TS knows Angular will inject this
  @ViewChild('barcodeSvg') barcodeSvgRef!: ElementRef<SVGSVGElement>;

  private sub?: Subscription;

  ngOnInit() {
    // Re-render barcode whenever the value changes
    if (this.formControl) {
      this.sub = this.formControl.valueChanges.subscribe(() => {
        this.renderBarcode();
      });
    }
  }

  ngAfterViewInit() {
    // Initial render when the view is ready
    this.renderBarcode();
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  private renderBarcode() {
    if (!this.barcodeSvgRef) {
      return;
    }
    const value: string = this.formControl?.value || '';

    const svg = this.barcodeSvgRef.nativeElement;

    // Clear previous barcode
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    if (!value) {
      return;
    }

    try {
      JsBarcode(svg, value, {
        format: 'CODE128',
        displayValue: true,
        fontSize: 14,
        height: 60,
        margin: 8,
      });
    } catch (e) {
      console.error('Failed to render barcode:', e);
    }
  }

  downloadBarcode() {
    if (!this.barcodeSvgRef) {
      return;
    }

    const svgElement = this.barcodeSvgRef.nativeElement;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgElement);

    const blob = new Blob([source], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    const filenameBase =
      (this.formControl?.value as string) || 'variant-serial-code';
    a.download = `${filenameBase}-barcode.svg`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
