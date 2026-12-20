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
  },
  {
    path: 'popover',
    loadComponent: () => import('./pages/popover-page/popover-page.component').then(m => m.PopoverPageComponent)
  },
  {
    path: 'timeline',
    loadComponent: () => import('./pages/timeline-page/timeline-page.component').then(m => m.TimelinePageComponent)
  },
  {
    path: 'command-palette',
    loadComponent: () => import('./pages/command-palette-page/command-palette-page.component').then(m => m.CommandPalettePageComponent)
  },
  {
    path: 'chip-input',
    loadComponent: () => import('./pages/chip-input-page/chip-input-page.component').then(m => m.ChipInputPageComponent)
  },
  {
    path: 'autocomplete',
    loadComponent: () => import('./pages/autocomplete-page/autocomplete-page.component').then(m => m.AutocompletePageComponent)
  },
  {
    path: 'qr-code',
    loadComponent: () => import('./pages/qr-code-page/qr-code-page.component').then(m => m.QrCodePageComponent)
  },
  {
    path: 'color-picker',
    loadComponent: () => import('./pages/color-picker-page/color-picker-page.component').then(m => m.ColorPickerPageComponent)
  },
  {
    path: 'toast',
    loadComponent: () => import('./pages/toast-page/toast-page.component').then(m => m.ToastPageComponent)
  },
  {
    path: 'skeleton-loader',
    loadComponent: () => import('./pages/skeleton-loader-page/skeleton-loader-page.component').then(m => m.SkeletonLoaderPageComponent)
  },
  {
    path: 'tooltip',
    loadComponent: () => import('./pages/tooltip-page/tooltip-page.component').then(m => m.TooltipPageComponent)
  },
  {
    path: 'pagination',
    loadComponent: () => import('./pages/pagination-page/pagination-page.component').then(m => m.PaginationPageComponent)
  },
  {
    path: 'time-picker-field',
    loadComponent: () => import('./pages/time-picker-field-page/time-picker-field-page.component').then(m => m.TimePickerFieldPageComponent)
  },
  {
    path: 'card',
    loadComponent: () => import('./pages/card-page/card-page.component').then(m => m.CardPageComponent)
  },
  {
    path: 'kbd',
    loadComponent: () => import('./pages/kbd-page/kbd-page.component').then(m => m.KbdPageComponent)
  },
  {
    path: 'icon',
    loadComponent: () => import('./pages/icon-page/icon-page.component').then(m => m.IconPageComponent)
  },
  {
    path: 'tx-success-modal',
    loadComponent: () => import('./pages/tx-success-modal-page/tx-success-modal-page.component').then(m => m.TxSuccessModalPageComponent)
  },
  {
    path: 'button-group',
    loadComponent: () => import('./pages/button-group-page/button-group-page.component').then(m => m.ButtonGroupPageComponent)
  },
  {
    path: 'image-lightbox',
    loadComponent: () => import('./pages/image-lightbox-page/image-lightbox-page.component').then(m => m.ImageLightboxPageComponent)
  },
  {
    path: 'rating',
    loadComponent: () => import('./pages/rating-page/rating-page.component').then(m => m.RatingPageComponent)
  },
  {
    path: 'tree-view',
    loadComponent: () => import('./pages/tree-view-page/tree-view-page.component').then(m => m.TreeViewPageComponent)
  },
  {
    path: 'speed-dial',
    loadComponent: () => import('./pages/speed-dial-page/speed-dial-page.component').then(m => m.SpeedDialPageComponent)
  },
  {
    path: 'carousel',
    loadComponent: () => import('./pages/carousel-page/carousel-page.component').then(m => m.CarouselPageComponent)
  }
];
