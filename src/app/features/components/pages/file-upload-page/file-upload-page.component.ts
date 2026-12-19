import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal } from '@angular/core';
import { UploadFileItem } from '@shared/components/file-upload/file-upload.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { FileUploadComponent } from '@shared/components/file-upload/file-upload.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-file-upload-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    FileUploadComponent,
    TranslatePipe
  ],
  templateUrl: './file-upload-page.component.html'
})
export class FileUploadPageComponent {
  public demoFileUploadSingle = signal<UploadFileItem[]>([]);
  public demoFileUploadMulti = signal<UploadFileItem[]>([]);
  public demoFileUploadAvatar = signal<UploadFileItem[]>([]);
}
