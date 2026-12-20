import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QrCodeComponent } from './qr-code.component';
import { generateQrMatrix, getQrByteCapacity } from './qr-encoder';

describe('QrCodeComponent', () => {
  let component: QrCodeComponent;
  let fixture: ComponentFixture<QrCodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrCodeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QrCodeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('value', '0x7a524895AecD597FC5946aDD0Ad5F5B2B1122222');
    fixture.detectChanges();
  });

  it('generates valid ISO QR matrices across versions 1..40', () => {
    const shortQr = generateQrMatrix('hello', 'L');
    expect(shortQr.version).toBe(1);
    expect(shortQr.size).toBe(21);
    expect(shortQr.modules[shortQr.size - 8][8]).toBe(true);

    const suiAddress = '0x' + 'a'.repeat(64);
    const suiQr = generateQrMatrix(suiAddress, 'M');
    expect(suiQr.version).toBe(5);
    expect(suiQr.size).toBe(37);

    const v10Payload =
      'ethereum:0x7a524895AecD597FC5946aDD0Ad5F5B2B1122222@1/transfer?address=0x4200000000000000000000000000000000000006&uint256=1000000000000000000';
    const v10Qr = generateQrMatrix(v10Payload, 'Q');
    expect(v10Qr.version).toBe(10);
    expect(v10Qr.size).toBe(57);
    expect(v10Qr.modules[6][28]).toBe(true);

    const v40Payload = 'x'.repeat(getQrByteCapacity('L', 40));
    const v40Qr = generateQrMatrix(v40Payload, 'L');
    expect(v40Qr.version).toBe(40);
    expect(v40Qr.size).toBe(177);
    expect(v40Qr.modules[v40Qr.size - 8][8]).toBe(true);
  });

  it('throws instead of truncating payloads exceeding capacity', () => {
    const maxV10 = getQrByteCapacity('M', 10);
    expect(() => generateQrMatrix('a'.repeat(maxV10 + 1), 'M', { maxVersion: 10 })).toThrow(
      RangeError
    );

    const maxV40 = getQrByteCapacity('H', 40);
    expect(() => generateQrMatrix('a'.repeat(maxV40 + 1), 'H')).toThrow(RangeError);
  });

  it('renders dark modules as a single merged SVG path for square and rounded styles', () => {
    const svg = fixture.nativeElement.querySelector('svg[role="img"]') as SVGSVGElement;
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('shape-rendering')).toBe('crispEdges');
    expect(svg.querySelectorAll('rect').length).toBe(1);
    const paths = svg.querySelectorAll('path');
    expect(paths.length).toBe(1);
    expect(paths[0].getAttribute('d')).toContain('M');

    fixture.componentRef.setInput('dotStyle', 'rounded');
    fixture.detectChanges();

    fixture.componentRef.setInput('margin', 1.5);
    fixture.detectChanges();
    expect(component.margin).toBe(1);
    expect(paths[0].getAttribute('d')).not.toMatch(/\.\d+\./);

    fixture.componentRef.setInput('margin', Number.POSITIVE_INFINITY);
    fixture.detectChanges();
    expect(component.margin).toBe(0);
    expect(Number.isFinite(component.viewBoxSize())).toBe(true);

    expect(svg.getAttribute('shape-rendering')).toBe('geometricPrecision');
    expect(paths[0].getAttribute('d')).toContain('a.34 .34');
  });

  it('auto-upgrades error correction to H when a center logo is shown', () => {
    fixture.componentRef.setInput('level', 'L');
    fixture.detectChanges();
    expect(component.effectiveLevel()).toBe('L');

    fixture.componentRef.setInput('showAppLogo', true);
    fixture.detectChanges();
    expect(component.effectiveLevel()).toBe('H');
  });

  it('shows overflow alert overlay when payload exceeds maxVersion', () => {
    fixture.componentRef.setInput('maxVersion', 1);
    fixture.componentRef.setInput('value', 'a'.repeat(100));
    fixture.detectChanges();

    expect(component.encodeError()).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('svg[role="img"]')?.getAttribute('aria-hidden')
    ).toBe('true');
    expect(component.modulesPath()).toBe('');
  });

  it('shows expired overlay and emits refresh on button click', () => {
    let refreshed = 0;
    component.refresh.subscribe(() => refreshed++);

    fixture.componentRef.setInput('status', 'expired');
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn).toBeTruthy();
    btn.click();
    expect(refreshed).toBe(1);
  });
});
