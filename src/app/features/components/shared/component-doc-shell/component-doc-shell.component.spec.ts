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
    demo: [
      { name: 'form-inputs-page.component.html', language: 'html', code: '<form></form>' },
      { name: 'form-inputs-page.component.ts', language: 'typescript', code: 'export class FormInputsPageComponent {}' }
    ]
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

  it('should render Preview / Code mode tabs and lazy-load demo sources when switching to Code', async () => {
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
    expect(fixture.nativeElement.textContent).toContain('form-inputs-page.component.ts');
  });

  it('should show error alert when doc source loading fails', async () => {
    loadSpy.mockRejectedValueOnce(new Error('Network error'));

    component.onViewModeChange('code');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.sourceError()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-alert')).toBeTruthy();
  });

  it('should link the category breadcrumb to its dedicated /home/:category route', () => {
    const items = component.breadcrumbs();
    expect(items[0].url).toBe('/home');
    expect(items[1].url).toBe('/home/form');
    expect(items[2].url).toBeUndefined();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('app-breadcrumb a')
    ) as HTMLAnchorElement[];
    expect(links.some(a => a.getAttribute('href') === '/home/form')).toBe(true);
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
