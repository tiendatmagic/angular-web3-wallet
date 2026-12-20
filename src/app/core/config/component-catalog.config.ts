export type ComponentCategory =
  | 'web3'
  | 'form'
  | 'data'
  | 'feedback'
  | 'navigation'
  | 'utility';

export interface ComponentCatalogItem {
  readonly slug: string;
  readonly route: string;
  readonly title: string;
  readonly descKey: string;
  readonly category: ComponentCategory;
  readonly icon: string;
  readonly keywords: readonly string[];
  readonly isFeatured?: boolean;
}

export const COMPONENT_CATEGORIES: readonly { id: 'all' | ComponentCategory; labelKey: string }[] = [
  { id: 'all', labelKey: 'catalog.all_categories' },
  { id: 'data', labelKey: 'catalog.categories.data' },
  { id: 'feedback', labelKey: 'catalog.categories.feedback' },
  { id: 'form', labelKey: 'catalog.categories.form' },
  { id: 'navigation', labelKey: 'catalog.categories.navigation' },
  { id: 'utility', labelKey: 'catalog.categories.utility' },
  { id: 'web3', labelKey: 'catalog.categories.web3' }
];

const RAW_COMPONENT_CATALOG: readonly ComponentCatalogItem[] = [
  {
    slug: 'web3-demo',
    route: '/web3-demo',
    title: 'Web3 Wallet Demo',
    descKey: 'catalog.items.web3_demo',
    category: 'web3',
    icon: 'wallet',
    keywords: ['wallet', 'web3', 'metamask', 'send', 'sign', 'network', 'balance', 'vi'],
    isFeatured: true
  },
  {
    slug: 'input-otp',
    route: '/components/input-otp',
    title: 'Input OTP',
    descKey: 'catalog.items.input_otp',
    category: 'form',
    icon: 'lock',
    keywords: ['otp', 'pin', 'code', '2fa', 'verify', 'ma pin']
  },
  {
    slug: 'form-inputs',
    route: '/components/form-inputs',
    title: 'Form Inputs & Buttons',
    descKey: 'catalog.items.form_inputs',
    category: 'form',
    icon: 'edit',
    keywords: ['input', 'textarea', 'button', 'form', 'field', 'nhap lieu', 'nut']
  },
  {
    slug: 'custom-select',
    route: '/components/custom-select',
    title: 'Select',
    descKey: 'catalog.items.custom_select',
    category: 'form',
    icon: 'chevron-down',
    keywords: ['select', 'dropdown', 'multi', 'combobox', 'chon']
  },
  {
    slug: 'custom-search',
    route: '/components/custom-search',
    title: 'Search Input',
    descKey: 'catalog.items.custom_search',
    category: 'form',
    icon: 'search',
    keywords: ['search', 'filter', 'find', 'tim kiem']
  },
  {
    slug: 'custom-switch',
    route: '/components/custom-switch',
    title: 'Switch',
    descKey: 'catalog.items.custom_switch',
    category: 'form',
    icon: 'toggle',
    keywords: ['switch', 'toggle', 'boolean', 'cong tac']
  },
  {
    slug: 'custom-radio',
    route: '/components/custom-radio',
    title: 'Radio Group',
    descKey: 'catalog.items.custom_radio',
    category: 'form',
    icon: 'dot',
    keywords: ['radio', 'option', 'choice', 'lua chon']
  },
  {
    slug: 'custom-checkbox',
    route: '/components/custom-checkbox',
    title: 'Checkbox',
    descKey: 'catalog.items.custom_checkbox',
    category: 'form',
    icon: 'check',
    keywords: ['checkbox', 'check', 'tick', 'agree']
  },
  {
    slug: 'custom-slider',
    route: '/components/custom-slider',
    title: 'Slider',
    descKey: 'catalog.items.custom_slider',
    category: 'form',
    icon: 'sliders-horizontal',
    keywords: ['slider', 'range', 'value', 'thanh keo']
  },
  {
    slug: 'custom-date-picker',
    route: '/components/custom-date-picker',
    title: 'Date Picker',
    descKey: 'catalog.items.custom_date_picker',
    category: 'form',
    icon: 'calendar',
    keywords: ['date', 'calendar', 'picker', 'ngay']
  },
  {
    slug: 'custom-date-time-range',
    route: '/components/custom-date-time-range',
    title: 'Date Time Range',
    descKey: 'catalog.items.custom_date_time_range',
    category: 'form',
    icon: 'clock',
    keywords: ['datetime', 'range', 'time', 'khoang ngay', 'thoi gian']
  },
  {
    slug: 'file-upload',
    route: '/components/file-upload',
    title: 'File Upload',
    descKey: 'catalog.items.file_upload',
    category: 'form',
    icon: 'upload',
    keywords: ['upload', 'file', 'image', 'dropzone', 'tai len']
  },
  {
    slug: 'badge',
    route: '/components/badge',
    title: 'Badge',
    descKey: 'catalog.items.badge',
    category: 'data',
    icon: 'sparkles',
    keywords: ['badge', 'tag', 'chip', 'status', 'nhan', 'tooltip']
  },
  {
    slug: 'avatar',
    route: '/components/avatar',
    title: 'Avatar',
    descKey: 'catalog.items.avatar',
    category: 'data',
    icon: 'user',
    keywords: ['avatar', 'profile', 'group', 'stack', 'anh dai dien']
  },
  {
    slug: 'stat-card',
    route: '/components/stat-card',
    title: 'Stat Card',
    descKey: 'catalog.items.stat_card',
    category: 'data',
    icon: 'bolt',
    keywords: ['stat', 'metric', 'kpi', 'card', 'thong ke']
  },
  {
    slug: 'table',
    route: '/components/table',
    title: 'Data Table',
    descKey: 'catalog.items.table',
    category: 'data',
    icon: 'tables',
    keywords: ['table', 'grid', 'pagination', 'sort', 'bang']
  },
  {
    slug: 'code-block',
    route: '/components/code-block',
    title: 'Code Block',
    descKey: 'catalog.items.code_block',
    category: 'data',
    icon: 'code',
    keywords: ['code', 'snippet', 'highlight', 'syntax', 'ma nguon']
  },
  {
    slug: 'empty-state',
    route: '/components/empty-state',
    title: 'Empty State',
    descKey: 'catalog.items.empty_state',
    category: 'data',
    icon: 'layers',
    keywords: ['empty', 'placeholder', 'no data', 'trong']
  },
  {
    slug: 'alert',
    route: '/components/alert',
    title: 'Alert',
    descKey: 'catalog.items.alert',
    category: 'feedback',
    icon: 'info',
    keywords: ['alert', 'banner', 'notice', 'warning', 'error', 'thong bao']
  },
  {
    slug: 'progress',
    route: '/components/progress',
    title: 'Progress',
    descKey: 'catalog.items.progress',
    category: 'feedback',
    icon: 'progress-circle',
    keywords: ['progress', 'bar', 'loading', 'percent', 'tien do']
  },
  {
    slug: 'modal',
    route: '/components/modal',
    title: 'Modal & Confirm',
    descKey: 'catalog.items.modal',
    category: 'feedback',
    icon: 'layers',
    keywords: ['modal', 'dialog', 'confirm', 'delete', 'popup', 'hop thoai']
  },
  {
    slug: 'drawer',
    route: '/components/drawer',
    title: 'Drawer',
    descKey: 'catalog.items.drawer',
    category: 'feedback',
    icon: 'sidebar',
    keywords: ['drawer', 'sheet', 'panel', 'ngan keo']
  },
  {
    slug: 'dropdown',
    route: '/components/dropdown',
    title: 'Dropdown & Voice Chat',
    descKey: 'catalog.items.dropdown',
    category: 'feedback',
    icon: 'menu',
    keywords: ['dropdown', 'menu', 'submenu', 'context', 'voice']
  },
  {
    slug: 'tab-group',
    route: '/components/tab-group',
    title: 'Tab Group',
    descKey: 'catalog.items.tab_group',
    category: 'navigation',
    icon: 'layers',
    keywords: ['tab', 'segment', 'pill', 'switch']
  },
  {
    slug: 'stepper',
    route: '/components/stepper',
    title: 'Stepper',
    descKey: 'catalog.items.stepper',
    category: 'navigation',
    icon: 'arrow-right',
    keywords: ['stepper', 'steps', 'wizard', 'buoc']
  },
  {
    slug: 'breadcrumb',
    route: '/components/breadcrumb',
    title: 'Breadcrumb',
    descKey: 'catalog.items.breadcrumb',
    category: 'navigation',
    icon: 'chevron-right',
    keywords: ['breadcrumb', 'path', 'navigation', 'duong dan']
  },
  {
    slug: 'copy-to-clipboard',
    route: '/components/copy-to-clipboard',
    title: 'Copy to Clipboard',
    descKey: 'catalog.items.copy_to_clipboard',
    category: 'navigation',
    icon: 'copy',
    keywords: ['copy', 'clipboard', 'toast', 'sao chep']
  },
  {
    slug: 'accordion',
    route: '/components/accordion',
    title: 'Accordion',
    descKey: 'catalog.items.accordion',
    category: 'utility',
    icon: 'chevron-down',
    keywords: ['accordion', 'collapse', 'faq', 'expand']
  },
  {
    slug: 'divider',
    route: '/components/divider',
    title: 'Divider',
    descKey: 'catalog.items.divider',
    category: 'utility',
    icon: 'minus',
    keywords: ['divider', 'separator', 'line', 'phan cach']
  },
  {
    slug: 'ripple',
    route: '/components/ripple',
    title: 'Ripple Effect',
    descKey: 'catalog.items.ripple',
    category: 'utility',
    icon: 'sparkles',
    keywords: ['ripple', 'wave', 'touch', 'effect', 'gon song']
  },
  {
    slug: 'aura',
    route: '/components/aura',
    title: 'Aura Glow',
    descKey: 'catalog.items.aura',
    category: 'web3',
    icon: 'sparkles',
    keywords: ['aura', 'glow', 'gradient', 'border', 'neon', 'phat sang']
  },
  {
    slug: 'language-selector',
    route: '/components/language-selector',
    title: 'Language Selector',
    descKey: 'catalog.items.language_selector',
    category: 'utility',
    icon: 'globe',
    keywords: ['language', 'i18n', 'vi', 'en', 'ngon ngu']
  },
  {
    slug: 'popover',
    route: '/components/popover',
    title: 'Popover & Popconfirm',
    descKey: 'catalog.items.popover',
    category: 'feedback',
    icon: 'message-square',
    keywords: ['popover', 'popconfirm', 'confirm', 'tooltip', 'overlay', 'floating', 'xac nhan']
  },
  {
    slug: 'timeline',
    route: '/components/timeline',
    title: 'Timeline',
    descKey: 'catalog.items.timeline',
    category: 'data',
    icon: 'route',
    keywords: ['timeline', 'activity', 'history', 'feed', 'log', 'transaction', 'dong thoi gian']
  },
  {
    slug: 'command-palette',
    route: '/components/command-palette',
    title: 'Command Palette',
    descKey: 'catalog.items.command_palette',
    category: 'navigation',
    icon: 'keyboard',
    keywords: ['command', 'palette', 'spotlight', 'ctrl+k', 'cmd+k', 'search', 'shortcut', 'lenh nhanh']
  },
  {
    slug: 'chip-input',
    route: '/components/chip-input',
    title: 'Chip / Tag Input',
    descKey: 'catalog.items.chip_input',
    category: 'form',
    icon: 'tag',
    keywords: ['chip', 'tag', 'input', 'token', 'email', 'multi', 'paste', 'nhap tag']
  },
  {
    slug: 'autocomplete',
    route: '/components/autocomplete',
    title: 'Autocomplete',
    descKey: 'catalog.items.autocomplete',
    category: 'form',
    icon: 'search',
    keywords: ['autocomplete', 'combobox', 'suggest', 'async', 'debounce', 'typeahead', 'goi y']
  },
  {
    slug: 'qr-code',
    route: '/components/qr-code',
    title: 'QR Code',
    descKey: 'catalog.items.qr_code',
    category: 'web3',
    icon: 'qr-code',
    keywords: ['qr', 'qrcode', 'wallet', 'receive', 'scan', 'svg', 'web3', 'ma qr']
  },
  {
    slug: 'color-picker',
    route: '/components/color-picker',
    title: 'Color Picker',
    descKey: 'catalog.items.color_picker',
    category: 'web3',
    icon: 'sparkles',
    keywords: ['color', 'picker', 'theme', 'hex', 'hsv', 'primary', 'mau sac', 'dynamic']
  },
  {
    slug: 'toast',
    route: '/components/toast',
    title: 'Toast',
    descKey: 'catalog.items.toast',
    category: 'feedback',
    icon: 'info',
    keywords: ['toast', 'notification', 'snackbar', 'success', 'error', 'warning', 'thong bao']
  },
  {
    slug: 'skeleton-loader',
    route: '/components/skeleton-loader',
    title: 'Skeleton Loader',
    descKey: 'catalog.items.skeleton_loader',
    category: 'feedback',
    icon: 'layers',
    keywords: ['skeleton', 'loader', 'shimmer', 'loading', 'placeholder', 'khung cho']
  },
  {
    slug: 'tooltip',
    route: '/components/tooltip',
    title: 'Tooltip',
    descKey: 'catalog.items.tooltip',
    category: 'feedback',
    icon: 'message-square',
    keywords: ['tooltip', 'hint', 'hover', 'directive', 'placement', 'chu thich']
  },
  {
    slug: 'pagination',
    route: '/components/pagination',
    title: 'Pagination',
    descKey: 'catalog.items.pagination',
    category: 'navigation',
    icon: 'chevron-right',
    keywords: ['pagination', 'page', 'pager', 'paging', 'phan trang']
  },
  {
    slug: 'time-picker-field',
    route: '/components/time-picker-field',
    title: 'Time Picker',
    descKey: 'catalog.items.time_picker_field',
    category: 'form',
    icon: 'clock',
    keywords: ['time', 'picker', 'hour', 'minute', 'gio', 'phut', 'thoi gian']
  },
  {
    slug: 'card',
    route: '/components/card',
    title: 'Card',
    descKey: 'catalog.items.card',
    category: 'data',
    icon: 'grid',
    keywords: ['card', 'panel', 'surface', 'interactive', 'glass', 'the']
  },
  {
    slug: 'kbd',
    route: '/components/kbd',
    title: 'Kbd Shortcut',
    descKey: 'catalog.items.kbd',
    category: 'utility',
    icon: 'keyboard',
    keywords: ['kbd', 'keyboard', 'shortcut', 'hotkey', 'keycap', 'phim tat']
  },
  {
    slug: 'icon',
    route: '/components/icon',
    title: 'Icon Gallery',
    descKey: 'catalog.items.icon',
    category: 'utility',
    icon: 'sparkles',
    keywords: ['icon', 'svg', 'gallery', 'symbol', 'search', 'bieu tuong']
  },
  {
    slug: 'tx-success-modal',
    route: '/components/tx-success-modal',
    title: 'Tx Success Modal',
    descKey: 'catalog.items.tx_success_modal',
    category: 'web3',
    icon: 'check-circle',
    keywords: ['tx', 'transaction', 'success', 'modal', 'hash', 'explorer', 'web3', 'giao dich']
  },
  {
    slug: 'button-group',
    route: '/components/button-group',
    title: 'Button Group & Split',
    descKey: 'catalog.items.button_group',
    category: 'form',
    icon: 'layers',
    keywords: ['button', 'group', 'split', 'toggle', 'toolbar', 'action', 'dropdown', 'nhom nut']
  },
  {
    slug: 'image-lightbox',
    route: '/components/image-lightbox',
    title: 'Image Lightbox',
    descKey: 'catalog.items.image_lightbox',
    category: 'data',
    icon: 'photo',
    keywords: ['image', 'lightbox', 'gallery', 'preview', 'zoom', 'rotate', 'nft', 'anh']
  },
  {
    slug: 'rating',
    route: '/components/rating',
    title: 'Rating',
    descKey: 'catalog.items.rating',
    category: 'form',
    icon: 'star',
    keywords: ['rating', 'star', 'review', 'score', 'half', 'danh gia', 'sao']
  },
  {
    slug: 'tree-view',
    route: '/components/tree-view',
    title: 'Tree View',
    descKey: 'catalog.items.tree_view',
    category: 'data',
    icon: 'list',
    keywords: ['tree', 'hierarchy', 'folder', 'rbac', 'permission', 'indeterminate', 'cay thu muc', 'phan quyen']
  },
  {
    slug: 'speed-dial',
    route: '/components/speed-dial',
    title: 'FAB / Speed Dial',
    descKey: 'catalog.items.speed_dial',
    category: 'navigation',
    icon: 'plus',
    keywords: ['fab', 'speed dial', 'floating', 'action', 'mobile', 'nut noi']
  },
  {
    slug: 'carousel',
    route: '/components/carousel',
    title: 'Carousel',
    descKey: 'catalog.items.carousel',
    category: 'data',
    icon: 'photo',
    keywords: ['carousel', 'slider', 'banner', 'swipe', 'autoplay', 'nft', 'trinh chieu']
  }
];

export const COMPONENT_CATALOG: readonly ComponentCatalogItem[] = [...RAW_COMPONENT_CATALOG].sort(
  (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' })
);

export function getCatalogItem(slug: string): ComponentCatalogItem | undefined {
  return COMPONENT_CATALOG.find(item => item.slug === slug);
}

export function getCatalogNeighbors(slug: string): {
  current?: ComponentCatalogItem;
  prev?: ComponentCatalogItem;
  next?: ComponentCatalogItem;
} {
  const index = COMPONENT_CATALOG.findIndex(item => item.slug === slug);
  if (index === -1) return {};
  return {
    current: COMPONENT_CATALOG[index],
    prev: index > 0 ? COMPONENT_CATALOG[index - 1] : undefined,
    next: index < COMPONENT_CATALOG.length - 1 ? COMPONENT_CATALOG[index + 1] : undefined
  };
}
