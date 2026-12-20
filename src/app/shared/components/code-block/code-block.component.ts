import { Component, Input, computed, signal, inject, ChangeDetectionStrategy, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { TabGroupComponent, TabOption } from '../tab-group/tab-group.component';
import { RippleDirective } from '../ripple/ripple.directive';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface CodeFile {
  name: string;
  language?: string;
  code: string;
  highlightLines?: number[];
}

@Component({
  selector: 'app-code-block',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TabGroupComponent, RippleDirective, TooltipDirective, TranslatePipe],
  templateUrl: './code-block.component.html',
  host: { 'class': 'block' }
})
export class CodeBlockComponent {
  public translationService = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer !== null) {
        clearTimeout(this.copiedTimer);
        this.copiedTimer = null;
      }
    });
  }
  @Input() code: string = '';
  @Input() language: string = 'typescript';
  @Input() fileName: string = '';
  private readonly filesSignal = signal<CodeFile[]>([]);
  @Input() set files(value: CodeFile[]) {
    this.filesSignal.set(value || []);
  }
  get files(): CodeFile[] {
    return this.filesSignal();
  }
  @Input() showLineNumbers: boolean = true;
  @Input() highlightLines: number[] = [];
  @Input() showCopyButton: boolean = true;
  @Input() collapsible: boolean = false;
  @Input() maxHeight: string = '420px';
  @Input() set wrapLines(val: boolean) {
    this.isWrapped.set(val);
  }

  readonly activeIndex = signal<number>(0);
  readonly copied = signal<boolean>(false);
  readonly isWrapped = signal<boolean>(false);
  readonly isCollapsed = signal<boolean>(false);

  readonly fileTabs = computed<TabOption[]>(() =>
    this.filesSignal().map((file, index) => ({
      value: index,
      label: file.name,
      icon: 'file-code'
    }))
  );

  readonly currentFile = computed(() => {
    const fileList = this.filesSignal();
    if (fileList.length > 0) {
      const idx = Math.min(this.activeIndex(), fileList.length - 1);
      return fileList[idx];
    }
    return {
      name: this.fileName,
      language: this.language,
      code: this.code,
      highlightLines: this.highlightLines
    };
  });

  readonly currentCode = computed(() => this.currentFile().code || '');
  readonly currentLanguage = computed(() => (this.currentFile().language || this.language || 'code').toLowerCase());
  readonly currentFileName = computed(() => this.currentFile().name || this.fileName);
  readonly activeHighlightLines = computed(() => this.currentFile().highlightLines || this.highlightLines || []);

  readonly lineList = computed(() => {
    const rawCode = this.currentCode();
    if (!rawCode) return [];
    const lines = rawCode.split('\n');
    const highlights = new Set(this.activeHighlightLines());
    const lang = this.currentLanguage();
    const state = { inTag: false, inBlockComment: false, inHtmlComment: false };

    return lines.map((lineText, index) => {
      const lineNum = index + 1;
      return {
        number: lineNum,
        text: lineText,
        html: this.highlightLineSyntax(lineText, lang, state),
        isHighlighted: highlights.has(lineNum)
      };
    });
  });

  selectTab(index: number, event?: Event): void {
    this.activeIndex.set(index);
    if (event?.currentTarget) {
      (event.currentTarget as HTMLElement).scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }

  toggleWrap(): void {
    this.isWrapped.update(w => !w);
  }

  toggleCollapse(): void {
    this.isCollapsed.update(c => !c);
  }

  copyCode(): void {
    const textToCopy = this.currentCode();
    if (!textToCopy) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        this.triggerCopiedState();
      }).catch(() => {
        this.fallbackCopyText(textToCopy);
      });
    } else {
      this.fallbackCopyText(textToCopy);
    }
  }

  private fallbackCopyText(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      this.triggerCopiedState();
    } catch {}
    document.body.removeChild(textarea);
  }

  private triggerCopiedState(): void {
    this.copied.set(true);
    if (this.copiedTimer !== null) {
      clearTimeout(this.copiedTimer);
    }
    this.copiedTimer = setTimeout(() => {
      this.copied.set(false);
      this.copiedTimer = null;
    }, 2000);
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private wrapToken(text: string, type: string): string {
    const safe = this.escapeHtml(text);
    if (!type || type === 'plain') return safe;
    return `<span class="tok-${type}">${safe}</span>`;
  }

  private highlightLineSyntax(
    line: string,
    lang: string,
    state: { inTag: boolean; inBlockComment: boolean; inHtmlComment: boolean }
  ): string {
    if (!line) return '&nbsp;';

    if (lang === 'html' || lang === 'xml' || lang === 'svg') {
      return this.highlightHtmlLine(line, state);
    }

    if (lang === 'scss' || lang === 'css') {
      return this.highlightStyleLine(line, state);
    }

    return this.highlightScriptLine(line, state);
  }

  private highlightHtmlLine(
    line: string,
    state: { inTag: boolean; inBlockComment: boolean; inHtmlComment: boolean }
  ): string {
    const out: string[] = [];
    const len = line.length;
    let i = 0;

    const pushInterpolation = (expr: string) => {
      let k = 0;
      while (k < expr.length) {
        const ch = expr[k];
        if (ch === '"' || ch === "'") {
          let j = k + 1;
          while (j < expr.length && (expr[j] !== ch || expr[j - 1] === '\\')) j++;
          if (j < expr.length) j++;
          out.push(this.wrapToken(expr.slice(k, j), 'string'));
          k = j;
          continue;
        }
        if (ch === '|') {
          out.push(this.wrapToken('|', 'keyword'));
          k++;
          continue;
        }
        if (/[0-9]/.test(ch)) {
          let j = k;
          while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
          out.push(this.wrapToken(expr.slice(k, j), 'number'));
          k = j;
          continue;
        }
        if (/[a-zA-Z_$]/.test(ch)) {
          let j = k;
          while (j < expr.length && /[a-zA-Z0-9_$-]/.test(expr[j])) j++;
          const word = expr.slice(k, j);
          if (word === 'true' || word === 'false' || word === 'null' || word === 'undefined') {
            out.push(this.wrapToken(word, 'keyword'));
          } else if (expr[j] === '(') {
            out.push(this.wrapToken(word, 'function'));
          } else {
            out.push(this.wrapToken(word, 'plain'));
          }
          k = j;
          continue;
        }
        out.push(this.wrapToken(ch, 'plain'));
        k++;
      }
    };

    while (i < len) {
      if (state.inHtmlComment) {
        const end = line.indexOf('-->', i);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 3), 'comment'));
        state.inHtmlComment = false;
        i = end + 3;
        continue;
      }

      if (!state.inTag && line.startsWith('<!--', i)) {
        const end = line.indexOf('-->', i + 4);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          state.inHtmlComment = true;
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 3), 'comment'));
        i = end + 3;
        continue;
      }

      if (!state.inTag && line.startsWith('{{', i)) {
        const end = line.indexOf('}}', i + 2);
        out.push(this.wrapToken('{{', 'punct'));
        if (end === -1) {
          pushInterpolation(line.slice(i + 2));
          break;
        }
        pushInterpolation(line.slice(i + 2, end));
        out.push(this.wrapToken('}}', 'punct'));
        i = end + 2;
        continue;
      }

      if (!state.inTag && line[i] === '@') {
        const match = /^@(if|else|for|empty|switch|case|default|defer|placeholder|loading|error|let)\b/.exec(
          line.slice(i)
        );
        if (match) {
          out.push(this.wrapToken(match[0], 'keyword'));
          i += match[0].length;
          continue;
        }
      }

      if (!state.inTag && line[i] === '<' && (line[i + 1] === '/' || /[a-zA-Z!]/.test(line[i + 1] || ''))) {
        const isClosing = line[i + 1] === '/';
        out.push(this.wrapToken(isClosing ? '</' : '<', 'punct'));
        i += isClosing ? 2 : 1;

        let j = i;
        while (j < len && /[a-zA-Z0-9_:.-]/.test(line[j])) j++;
        if (j > i) {
          out.push(this.wrapToken(line.slice(i, j), 'tag'));
          i = j;
        }
        state.inTag = true;
        continue;
      }

      if (state.inTag) {
        if (line.startsWith('/>', i)) {
          out.push(this.wrapToken('/>', 'punct'));
          state.inTag = false;
          i += 2;
          continue;
        }
        if (line[i] === '>') {
          out.push(this.wrapToken('>', 'punct'));
          state.inTag = false;
          i++;
          continue;
        }
        if (line[i] === '"' || line[i] === "'") {
          const quote = line[i];
          let j = i + 1;
          while (j < len && line[j] !== quote) j++;
          if (j < len) j++;
          out.push(this.wrapToken(line.slice(i, j), 'string'));
          i = j;
          continue;
        }
        if (line[i] === '=') {
          out.push(this.wrapToken('=', 'punct'));
          i++;
          continue;
        }
        if (/\s/.test(line[i])) {
          let j = i;
          while (j < len && /\s/.test(line[j])) j++;
          out.push(this.escapeHtml(line.slice(i, j)));
          i = j;
          continue;
        }
        const ngMatch = /^(\[\([a-zA-Z0-9_.-]+\)\]|\[[a-zA-Z0-9_.@!-]+\]|\([a-zA-Z0-9_.@-]+\)|\*[a-zA-Z0-9_-]+|#[a-zA-Z0-9_-]+)/.exec(
          line.slice(i)
        );
        if (ngMatch) {
          out.push(this.wrapToken(ngMatch[0], 'angular'));
          i += ngMatch[0].length;
          continue;
        }
        const attrMatch = /^[a-zA-Z_:][a-zA-Z0-9_:.-]*/.exec(line.slice(i));
        if (attrMatch) {
          out.push(this.wrapToken(attrMatch[0], 'attr'));
          i += attrMatch[0].length;
          continue;
        }
        out.push(this.wrapToken(line[i], 'plain'));
        i++;
        continue;
      }

      if (line[i] === "'" || line[i] === '"') {
        const quote = line[i];
        let j = i + 1;
        while (j < len && (line[j] !== quote || line[j - 1] === '\\')) j++;
        if (j < len) j++;
        out.push(this.wrapToken(line.slice(i, j), 'string'));
        i = j;
        continue;
      }

      if (line[i] === '|' && !/\w/.test(line[i + 1] || '')) {
        out.push(this.wrapToken('|', 'keyword'));
        i++;
        continue;
      }

      out.push(this.escapeHtml(line[i]));
      i++;
    }

    return out.join('');
  }

  private highlightStyleLine(
    line: string,
    state: { inTag: boolean; inBlockComment: boolean; inHtmlComment: boolean }
  ): string {
    const out: string[] = [];
    const len = line.length;
    let i = 0;

    while (i < len) {
      if (state.inBlockComment) {
        const end = line.indexOf('*/', i);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 2), 'comment'));
        state.inBlockComment = false;
        i = end + 2;
        continue;
      }
      if (line.startsWith('/*', i)) {
        const end = line.indexOf('*/', i + 2);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          state.inBlockComment = true;
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 2), 'comment'));
        i = end + 2;
        continue;
      }
      if (line.startsWith('//', i)) {
        out.push(this.wrapToken(line.slice(i), 'comment'));
        break;
      }
      if (line[i] === '"' || line[i] === "'") {
        const quote = line[i];
        let j = i + 1;
        while (j < len && (line[j] !== quote || line[j - 1] === '\\')) j++;
        if (j < len) j++;
        out.push(this.wrapToken(line.slice(i, j), 'string'));
        i = j;
        continue;
      }
      if (line[i] === '@') {
        const match = /^@[a-zA-Z-]+/.exec(line.slice(i));
        if (match) {
          out.push(this.wrapToken(match[0], 'decorator'));
          i += match[0].length;
          continue;
        }
      }
      if (line[i] === '#') {
        const hexMatch = /^#[0-9a-fA-F]{3,8}\b/.exec(line.slice(i));
        if (hexMatch) {
          out.push(this.wrapToken(hexMatch[0], 'keyword'));
          i += hexMatch[0].length;
          continue;
        }
      }
      const propMatch = /^(--?[a-zA-Z-][a-zA-Z0-9-]*)(?=\s*:)/.exec(line.slice(i));
      if (propMatch) {
        out.push(this.wrapToken(propMatch[1], 'attr'));
        i += propMatch[1].length;
        continue;
      }
      if (line[i] === '.' || line[i] === ':') {
        const selMatch = /^([.:][a-zA-Z_-][a-zA-Z0-9_-]*)/.exec(line.slice(i));
        if (selMatch && line[i] === '.') {
          out.push(this.wrapToken(selMatch[1], 'tag'));
          i += selMatch[1].length;
          continue;
        }
      }
      if (/[0-9]/.test(line[i])) {
        const numMatch = /^[0-9]+(?:\.[0-9]+)?(?:px|rem|em|%|vh|vw|ms|s|deg|fr)?/.exec(line.slice(i));
        if (numMatch) {
          out.push(this.wrapToken(numMatch[0], 'number'));
          i += numMatch[0].length;
          continue;
        }
      }
      out.push(this.escapeHtml(line[i]));
      i++;
    }

    return out.join('');
  }

  private highlightScriptLine(
    line: string,
    state: { inTag: boolean; inBlockComment: boolean; inHtmlComment: boolean }
  ): string {
    const keywords = new Set([
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
      'import', 'export', 'from', 'class', 'interface', 'type', 'public', 'private',
      'protected', 'readonly', 'async', 'await', 'new', 'this', 'extends', 'implements',
      'switch', 'case', 'default', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof',
      'true', 'false', 'null', 'undefined', 'boolean', 'string', 'number', 'void', 'unknown', 'any',
      'as', 'in', 'of', 'get', 'set', 'signal', 'computed', 'effect', 'inject', 'input', 'output'
    ]);

    const out: string[] = [];
    let i = 0;
    const len = line.length;

    while (i < len) {
      if (state.inBlockComment) {
        const end = line.indexOf('*/', i);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 2), 'comment'));
        state.inBlockComment = false;
        i = end + 2;
        continue;
      }

      if (line.startsWith('/*', i)) {
        const end = line.indexOf('*/', i + 2);
        if (end === -1) {
          out.push(this.wrapToken(line.slice(i), 'comment'));
          state.inBlockComment = true;
          break;
        }
        out.push(this.wrapToken(line.slice(i, end + 2), 'comment'));
        i = end + 2;
        continue;
      }

      if (line[i] === '/' && line[i + 1] === '/') {
        out.push(this.wrapToken(line.substring(i), 'comment'));
        break;
      }

      if (line[i] === '"' || line[i] === "'" || line[i] === '`') {
        const quote = line[i];
        let j = i + 1;
        while (j < len && (line[j] !== quote || line[j - 1] === '\\')) {
          j++;
        }
        if (j < len) j++;
        out.push(this.wrapToken(line.substring(i, j), 'string'));
        i = j;
        continue;
      }

      if (line[i] === '@' && /[a-zA-Z_]/.test(line[i + 1] || '')) {
        let j = i + 1;
        while (j < len && /[a-zA-Z0-9_]/.test(line[j])) j++;
        out.push(this.wrapToken(line.substring(i, j), 'decorator'));
        i = j;
        continue;
      }

      if (/[a-zA-Z_$]/.test(line[i])) {
        let j = i;
        while (j < len && /[a-zA-Z0-9_$]/.test(line[j])) j++;
        const word = line.substring(i, j);

        let k = j;
        while (k < len && /\s/.test(line[k])) k++;
        const isFunctionCall = line[k] === '(';
        const isObjectKey = line[k] === ':' && !/[?:]/.test(line[k + 1] || '');
        const isPascalCase = /^[A-Z][a-zA-Z0-9_]*$/.test(word);

        if (keywords.has(word)) {
          out.push(this.wrapToken(word, 'keyword'));
        } else if (isFunctionCall) {
          out.push(this.wrapToken(word, 'function'));
        } else if (isObjectKey) {
          out.push(this.wrapToken(word, 'attr'));
        } else if (isPascalCase) {
          out.push(this.wrapToken(word, 'type'));
        } else {
          out.push(this.wrapToken(word, 'plain'));
        }

        i = j;
        continue;
      }

      if (/[0-9]/.test(line[i])) {
        let j = i;
        while (j < len && /[0-9.]/.test(line[j])) j++;
        out.push(this.wrapToken(line.substring(i, j), 'number'));
        i = j;
        continue;
      }

      out.push(this.wrapToken(line[i], 'plain'));
      i++;
    }

    return out.join('');
  }
}

