import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { DocExampleComponent } from './doc-example.component';
import { CodeFile } from '../code-block/code-block.component';
import { DocSourceService } from '@core/services/doc-source.service';

@Component({
  standalone: true,
  imports: [DocExampleComponent],
  template: `
    <app-doc-example title="Demo Login" icon="lock" [files]="files">
      <div class="preview-content">Live Preview</div>
    </app-doc-example>
  `
})
class TestHostComponent {
  readonly files: CodeFile[] = [
    { name: 'login.html', language: 'html', code: '<app-form-field />' },
    { name: 'login.ts', language: 'typescript', code: 'export class Login {}' }
  ];
}

describe('DocExampleComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        {
          provide: DocSourceService,
          useValue: { isEnabled: true }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show preview content by default and hide code block', () => {
    const preview: HTMLElement = fixture.nativeElement.querySelector('.preview-content');
    const codeBlock = fixture.nativeElement.querySelector('app-code-block');

    expect(preview).toBeTruthy();
    expect(preview.parentElement?.classList.contains('hidden')).toBe(false);
    expect(codeBlock).toBeNull();
  });

  it('should switch to code view with copy button enabled while preserving preview DOM', () => {
    const docExample: DocExampleComponent =
      fixture.debugElement.children[0].componentInstance;

    docExample.onViewChange('code');
    fixture.detectChanges();

    const preview: HTMLElement = fixture.nativeElement.querySelector('.preview-content');
    const codeBlock = fixture.nativeElement.querySelector('app-code-block');
    const copyButton = fixture.nativeElement.querySelector('app-code-block button');

    expect(preview.parentElement?.classList.contains('hidden')).toBe(true);
    expect(codeBlock).toBeTruthy();
    expect(copyButton).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('login.html');
    expect(fixture.nativeElement.textContent).toContain('login.ts');
  });

  it('should accept single code string shorthand', () => {
    const singleFixture = TestBed.createComponent(DocExampleComponent);
    const comp = singleFixture.componentInstance;
    comp.code = '<button app-button>Hi</button>';
    comp.language = 'html';
    comp.defaultView = 'code';
    singleFixture.detectChanges();

    expect(comp.hasCode).toBe(true);
    expect(singleFixture.nativeElement.querySelector('app-code-block')).toBeTruthy();
  });

  it('should keep host reference intact', () => {
    expect(host.files.length).toBe(2);
  });
});

describe('DocExampleComponent (disabled)', () => {
  it('should hide code toggle tabs and block switching to code view when disabled', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        {
          provide: DocSourceService,
          useValue: { isEnabled: false }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const docExample: DocExampleComponent =
      fixture.debugElement.children[0].componentInstance;

    expect(docExample.hasCode).toBe(false);
    expect(fixture.nativeElement.querySelector('app-tab-group')).toBeNull();

    docExample.onViewChange('code');
    fixture.detectChanges();

    expect(docExample.activeView()).toBe('preview');
    expect(fixture.nativeElement.querySelector('app-code-block')).toBeNull();
  });
});
