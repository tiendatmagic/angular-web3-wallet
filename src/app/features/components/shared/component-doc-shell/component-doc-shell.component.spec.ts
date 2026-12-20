import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentDocShellComponent } from './component-doc-shell.component';
import { DocSourceBundle, DocSourceService } from '@core/services/doc-source.service';

describe('ComponentDocShellComponent', () => {
  let component: ComponentDocShellComponent;
  let fixture: ComponentFixture<ComponentDocShellComponent>;
  let loadSpy: ReturnType<typeof vi.fn>;

  const mockBundle: DocSourceBundle = {
    slug: 'form-inputs',
    demo: [{ name: 'form-inputs-page.component.html', language: 'html', code: '<form></form>' }],
    component: [{ name: 'form-field.component.ts', language: 'typescript', code: 'export class FormFieldComponent {}' }]
  };

  beforeEach(async () => {
    loadSpy = vi.fn().mockResolvedValue(mockBundle);

    await TestBed.configureTestingModule({
      imports: [ComponentDocShellComponent],
      providers: [
        provideRouter([]),
        {
          provide: DocSourceService,
          useValue: {
            isEnabled: true,
            getCached: vi.fn().mockReturnValue(undefined),
            load: loadSpy
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ComponentDocShellComponent);
    component = fixture.componentInstance;
    component.slug = 'form-inputs';
    fixture.detectChanges();
  });

  it('should render Preview / Code mode tabs and lazy-load sources when switching to Code', async () => {
    expect(component.activeView()).toBe('preview');
    expect(fixture.nativeElement.querySelector('app-tab-group')).toBeTruthy();
    expect(loadSpy).not.toHaveBeenCalled();

    component.onViewModeChange('code');
    expect(component.activeView()).toBe('code');
    expect(loadSpy).toHaveBeenCalledWith('form-inputs');

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-code-block')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('form-inputs-page.component.html');
  });

  it('should switch between demo and component source tabs', async () => {
    component.onViewModeChange('code');
    await fixture.whenStable();
    fixture.detectChanges();

    component.onSourceTabChange('component');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('form-field.component.ts');
  });

  it('should show error alert when doc source loading fails', async () => {
    loadSpy.mockRejectedValueOnce(new Error('Network error'));

    component.onViewModeChange('code');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.sourceError()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-alert')).toBeTruthy();
  });
});

describe('ComponentDocShellComponent (disabled)', () => {
  it('should hide Preview / Code tabs and ignore switching to code when disabled', async () => {
    const loadSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ComponentDocShellComponent],
      providers: [
        provideRouter([]),
        {
          provide: DocSourceService,
          useValue: {
            isEnabled: false,
            getCached: vi.fn().mockReturnValue(undefined),
            load: loadSpy
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ComponentDocShellComponent);
    const component = fixture.componentInstance;
    component.slug = 'form-inputs';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-tab-group')).toBeNull();
    component.onViewModeChange('code');
    expect(component.activeView()).toBe('preview');
    expect(loadSpy).not.toHaveBeenCalled();
  });
});
