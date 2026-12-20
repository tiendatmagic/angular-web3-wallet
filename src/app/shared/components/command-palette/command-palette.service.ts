import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CommandPaletteService {
  public readonly isOpen = signal<boolean>(false);

  public open(): void {
    this.isOpen.set(true);
  }

  public close(): void {
    this.isOpen.set(false);
  }

  public toggle(): void {
    this.isOpen.update((open) => !open);
  }
}
