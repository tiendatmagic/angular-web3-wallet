import { Routes } from '@angular/router';

export const COMPONENTS_ROUTES: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'custom-switch',
    loadComponent: () => import('./pages/custom-switch-page/custom-switch-page.component').then(m => m.CustomSwitchPageComponent)
  },
  {
    path: 'custom-radio',
    loadComponent: () => import('./pages/custom-radio-page/custom-radio-page.component').then(m => m.CustomRadioPageComponent)
  },
  {
    path: 'custom-checkbox',
    loadComponent: () => import('./pages/custom-checkbox-page/custom-checkbox-page.component').then(m => m.CustomCheckboxPageComponent)
  },
  {
    path: 'custom-search',
    loadComponent: () => import('./pages/custom-search-page/custom-search-page.component').then(m => m.CustomSearchPageComponent)
  },
  {
    path: 'custom-select',
    loadComponent: () => import('./pages/custom-select-page/custom-select-page.component').then(m => m.CustomSelectPageComponent)
  },
  {
    path: 'custom-date-picker',
    loadComponent: () => import('./pages/custom-date-picker-page/custom-date-picker-page.component').then(m => m.CustomDatePickerPageComponent)
  },
  {
    path: 'accordion',
    loadComponent: () => import('./pages/accordion-page/accordion-page.component').then(m => m.AccordionPageComponent)
  },
  {
    path: 'badge',
    loadComponent: () => import('./pages/badge-page/badge-page.component').then(m => m.BadgePageComponent)
  },
  {
    path: 'tab-group',
    loadComponent: () => import('./pages/tab-group-page/tab-group-page.component').then(m => m.TabGroupPageComponent)
  },
  {
    path: 'custom-slider',
    loadComponent: () => import('./pages/custom-slider-page/custom-slider-page.component').then(m => m.CustomSliderPageComponent)
  },
  {
    path: 'form-inputs',
    loadComponent: () => import('./pages/form-inputs-page/form-inputs-page.component').then(m => m.FormInputsPageComponent)
  },
  {
    path: 'custom-date-time-range',
    loadComponent: () => import('./pages/custom-date-time-range-page/custom-date-time-range-page.component').then(m => m.CustomDateTimeRangePageComponent)
  },
  {
    path: 'ripple',
    loadComponent: () => import('./pages/ripple-page/ripple-page.component').then(m => m.RipplePageComponent)
  },
  {
    path: 'aura',
    loadComponent: () => import('./pages/aura-page/aura-page.component').then(m => m.AuraPageComponent)
  },
  {
    path: 'table',
    loadComponent: () => import('./pages/table-page/table-page.component').then(m => m.TablePageComponent)
  },
  {
    path: 'code-block',
    loadComponent: () => import('./pages/code-block-page/code-block-page.component').then(m => m.CodeBlockPageComponent)
  },
  {
    path: 'file-upload',
    loadComponent: () => import('./pages/file-upload-page/file-upload-page.component').then(m => m.FileUploadPageComponent)
  },
  {
    path: 'input-otp',
    loadComponent: () => import('./pages/input-otp-page/input-otp-page.component').then(m => m.InputOtpPageComponent)
  },
  {
    path: 'dropdown',
    loadComponent: () => import('./pages/dropdown-page/dropdown-page.component').then(m => m.DropdownPageComponent)
  },
  {
    path: 'progress',
    loadComponent: () => import('./pages/progress-page/progress-page.component').then(m => m.ProgressPageComponent)
  },
  {
    path: 'modal',
    loadComponent: () => import('./pages/modal-page/modal-page.component').then(m => m.ModalPageComponent)
  },
  {
    path: 'language-selector',
    loadComponent: () => import('./pages/language-selector-page/language-selector-page.component').then(m => m.LanguageSelectorPageComponent)
  },
  {
    path: 'avatar',
    loadComponent: () => import('./pages/avatar-page/avatar-page.component').then(m => m.AvatarPageComponent)
  },
  {
    path: 'empty-state',
    loadComponent: () => import('./pages/empty-state-page/empty-state-page.component').then(m => m.EmptyStatePageComponent)
  },
  {
    path: 'alert',
    loadComponent: () => import('./pages/alert-page/alert-page.component').then(m => m.AlertPageComponent)
  },
  {
    path: 'drawer',
    loadComponent: () => import('./pages/drawer-page/drawer-page.component').then(m => m.DrawerPageComponent)
  },
  {
    path: 'stepper',
    loadComponent: () => import('./pages/stepper-page/stepper-page.component').then(m => m.StepperPageComponent)
  },
  {
    path: 'stat-card',
    loadComponent: () => import('./pages/stat-card-page/stat-card-page.component').then(m => m.StatCardPageComponent)
  },
  {
    path: 'breadcrumb',
    loadComponent: () => import('./pages/breadcrumb-page/breadcrumb-page.component').then(m => m.BreadcrumbPageComponent)
  },
  {
    path: 'divider',
    loadComponent: () => import('./pages/divider-page/divider-page.component').then(m => m.DividerPageComponent)
  },
  {
    path: 'copy-to-clipboard',
    loadComponent: () => import('./pages/copy-to-clipboard-page/copy-to-clipboard-page.component').then(m => m.CopyToClipboardPageComponent)
  }
];
