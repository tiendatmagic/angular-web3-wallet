import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileUploadComponent } from './file-upload.component';

describe('FileUploadComponent', () => {
  let component: FileUploadComponent;
  let fixture: ComponentFixture<FileUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileUploadComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileUploadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('autoUpload', false);
    fixture.detectChanges();
  });

  it('adds valid files, avoids mojibake bullet, and provides remove aria-label', () => {
    const file = new File(['hello world'], 'demo.txt', { type: 'text/plain' });
    component.onFileSelected({
      target: { files: [file], value: 'demo.txt' },
    } as unknown as Event);
    fixture.detectChanges();

    expect(component.files().length).toBe(1);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('•');
    expect(text).not.toContain('â€¢');

    const removeBtn = fixture.nativeElement.querySelector('button.btn-close-sm') as HTMLButtonElement;
    expect(removeBtn.getAttribute('aria-label')).toBeTruthy();

    removeBtn.click();
    fixture.detectChanges();
    expect(component.files().length).toBe(0);
  });

  it('rejects files exceeding maxSizeMB and surfaces an error alert', () => {
    fixture.componentRef.setInput('maxSizeMB', 1);

    const oversized = new File([new Uint8Array(2 * 1024 * 1024)], 'big.bin', {
      type: 'application/octet-stream',
    });
    component.onFileSelected({
      target: { files: [oversized], value: 'big.bin' },
    } as unknown as Event);
    fixture.detectChanges();

    expect(component.files().length).toBe(0);
    expect(component.globalError()).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-alert')).not.toBeNull();

    const closeBtn = fixture.nativeElement.querySelector('app-alert button[aria-label]') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();
    closeBtn.click();
    fixture.detectChanges();

    expect(component.globalError()).toBeNull();
    expect(fixture.nativeElement.querySelector('app-alert')).toBeNull();
  });
});
