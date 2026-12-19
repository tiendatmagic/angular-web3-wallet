import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CodeBlockComponent, CodeFile } from './code-block.component';
import { TranslationService } from '../../../core/services/translation.service';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('CodeBlockComponent', () => {
  let component: CodeBlockComponent;
  let fixture: ComponentFixture<CodeBlockComponent>;

  const mockFiles: CodeFile[] = [
    {
      name: 'web3.service.ts',
      language: 'typescript',
      code: `const service = "web3";`,
      highlightLines: [1]
    },
    {
      name: 'wallet.component.html',
      language: 'html',
      code: `<div class="wallet"></div>`
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CodeBlockComponent],
      providers: [TranslationService]
    }).compileComponents();

    fixture = TestBed.createComponent(CodeBlockComponent);
    component = fixture.componentInstance;
  });

  it('should create the component for single code file', () => {
    component.code = 'const greeting = "hello";';
    component.fileName = 'main.ts';
    component.language = 'typescript';
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.currentFileName()).toBe('main.ts');
    expect(component.currentLanguage()).toBe('typescript');
    expect(component.lineList().length).toBe(1);
  });

  it('should handle multi-file tabs and switch active file correctly', () => {
    component.files = mockFiles;
    fixture.detectChanges();

    expect(component.activeIndex()).toBe(0);
    expect(component.currentFileName()).toBe('web3.service.ts');
    expect(component.currentCode()).toBe('const service = "web3";');

    component.selectTab(1);
    fixture.detectChanges();

    expect(component.activeIndex()).toBe(1);
    expect(component.currentFileName()).toBe('wallet.component.html');
    expect(component.currentCode()).toBe('<div class="wallet"></div>');
    expect(component.currentLanguage()).toBe('html');
  });

  it('should toggle wrap lines and collapse state', () => {
    expect(component.isWrapped()).toBe(false);
    component.toggleWrap();
    expect(component.isWrapped()).toBe(true);

    expect(component.isCollapsed()).toBe(false);
    component.toggleCollapse();
    expect(component.isCollapsed()).toBe(true);
  });

  it('should trigger copied state when copyCode is called', async () => {
    component.code = 'const x = 10;';
    fixture.detectChanges();

    const mockWriteText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: mockWriteText
      }
    });

    component.copyCode();
    await Promise.resolve();
    expect(component.copied()).toBe(true);
    expect(mockWriteText).toHaveBeenCalledWith('const x = 10;');
  });

  it('should highlight HTML tags, attributes, Angular bindings, strings, and interpolation accurately', () => {
    component.language = 'html';
    component.code = [
      '<app-custom-switch',
      '  class="block w-full"',
      '  [checked]="demoMultiple()"',
      '  (checkedChange)="toggle($event)"',
      '/>',
      `{{ 'showcase.title' | translate }}`
    ].join('\n');
    fixture.detectChanges();

    const lines = component.lineList();
    expect(lines[0].html).toContain('<span class="tok-tag">app-custom-switch</span>');
    expect(lines[1].html).toContain('<span class="tok-attr">class</span>');
    expect(lines[1].html).toContain('<span class="tok-string">&quot;block w-full&quot;</span>');
    expect(lines[2].html).toContain('<span class="tok-angular">[checked]</span>');
    expect(lines[2].html).toContain('<span class="tok-string">&quot;demoMultiple()&quot;</span>');
    expect(lines[3].html).toContain('<span class="tok-angular">(checkedChange)</span>');
    expect(lines[5].html).toContain('<span class="tok-string">&#39;showcase.title&#39;</span>');
    expect(lines[5].html).toContain('<span class="tok-keyword">|</span>');
  });

  it('should highlight TypeScript types, object keys, and escape script tags safely', () => {
    component.language = 'typescript';
    component.code = [
      'export class DemoComponent {',
      '  selector: \'app-demo\',',
      '  raw = "<script>alert(1)</script>";',
      '}'
    ].join('\n');
    fixture.detectChanges();

    const lines = component.lineList();
    expect(lines[0].html).toContain('<span class="tok-keyword">export</span>');
    expect(lines[0].html).toContain('<span class="tok-type">DemoComponent</span>');
    expect(lines[1].html).toContain('<span class="tok-attr">selector</span>');
    expect(lines[2].html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
