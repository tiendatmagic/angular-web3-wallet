import { Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import { CodeFile } from '@shared/components/code-block/code-block.component';

export interface DocSourceBundle {
  readonly slug: string;
  readonly demo: CodeFile[];
  readonly component: CodeFile[];
}

@Injectable({
  providedIn: 'root'
})
export class DocSourceService {
  private readonly cache = new Map<string, DocSourceBundle>();

  public readonly isEnabled = (environment as { enableSourceViewer?: boolean }).enableSourceViewer === true;

  public getCached(slug: string): DocSourceBundle | undefined {
    return this.cache.get(slug);
  }

  public async load(slug: string): Promise<DocSourceBundle> {
    if (!this.isEnabled) {
      throw new Error('Doc source viewer is disabled.');
    }

    const cached = this.cache.get(slug);
    if (cached) return cached;

    if (typeof fetch === 'undefined' || typeof document === 'undefined') {
      throw new Error('Doc source fetching is only available in browser environments.');
    }

    const url = new URL(`doc-sources/${encodeURIComponent(slug)}.json`, document.baseURI).toString();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch doc sources for "${slug}" (${response.status})`);
    }

    const data = (await response.json()) as DocSourceBundle;
    this.cache.set(slug, data);
    return data;
  }
}
