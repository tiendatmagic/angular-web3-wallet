# Hướng dẫn Thiết kế Giao diện & Hệ thống Style (Design System Specification)

Tài liệu này đặc tả toàn bộ quy chuẩn thiết kế giao diện UI/UX của dự án **Angular Web3 Wallet Template** (Web3 DApp Starter Kit & Component Showcase).

---

## 1. Typography & Tương tác Văn bản (Typography & Interaction)

- **Phông chữ mặc định**: Sử dụng phông chữ **`Quicksand`** (phông chữ sans-serif bo tròn hiện đại, tạo cảm giác thân thiện, trẻ trung và cao cấp).
  - Tệp phông chữ được tích hợp sẵn trong ứng dụng (`public/fonts/quicksand/`) để tối ưu tốc độ tải trang và hoạt động mượt mà offline.
  - **CSS Variables**: `--font-sans` và `--font-display`.
  - **Fallback**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.
- **Kích thước & Độ đậm chữ (Font Size & Weight)**:
  - `text-xs` (12px) / `font-bold` hoặc `font-extrabold`: Dùng cho nhãn phụ, thông tin nhỏ, trạng thái thẻ, badge, nhãn form field.
  - `text-sm` (14px) / `font-semibold` hoặc `font-bold`: Dùng cho văn bản nội dung, thông tin bảng biểu, ô nhập liệu (Input), nút bấm nhỏ, dropdown menu items.
  - `text-base` (16px) / `font-bold` hoặc `font-black`: Dùng cho tiêu đề sản phẩm/thẻ, nút thao tác chính, số dư tiền ví Web3.
  - `text-lg` đến `text-xl` (18px - 20px) / `font-extrabold`: Dùng cho tiêu đề mục, tiêu đề card showcase.
  - `text-2xl` đến `text-3xl` (24px - 30px) / `font-black` hoặc `font-extrabold`: Dùng cho tiêu đề trang lớn, số liệu tổng quan trên Web3 Dashboard.
- **Quy tắc Tránh Chọn Văn bản (`select-none`)**:
  - Toàn bộ các phần tử điều khiển tương tác (nút bấm `.btn`, nhãn `.form-label`, tab items `.tab-item`, badge tương tác, switch, checkbox, radio, slider handle, avatar counter, popover/dropdown trigger và menu items) **bắt buộc** phải gán class `select-none` để tránh hiện tượng bôi đen văn bản khi click đúp hoặc thao tác nhanh.

---

## 2. Hệ màu sắc Động & Token Tailwind v4 (Dynamic Colors & Theme Tokens)

Hệ thống sử dụng cơ chế màu sắc động (Dynamic Theme) cho phép thay đổi linh hoạt tông màu thương hiệu DApp kết hợp với hệ thống biến CSS Tailwind CSS v4 `@theme`.

### 2.1. Màu sắc mặc định thương hiệu Web3 DApp

- **Màu chủ đạo (Primary Accent)**: **Tím Hồng Neon (`#ff00dd`)** - CSS Variable: `--dynamic-primary` / `--color-primary`.
- **Màu phụ trợ (Secondary Accent)**: **Tím Sáng Neon (`#8000ff`)** - CSS Variable: `--dynamic-secondary` / `--color-secondary`.
- **Fallback tĩnh**: Định nghĩa sẵn tại `:root` trong CSS toàn cục để đảm bảo không bị mất màu khi chưa kết nối ví hoặc vừa xóa cache:
  ```css
  :root {
    --dynamic-primary: #ff00dd;
    --dynamic-secondary: #8000ff;
  }
  ```
- **Quy tắc đồng bộ Light/Dark Mode**:
  - **Không** ghi đè `--dynamic-secondary` trong `html.dark` và **không** trộn `primary` ở Light Mode với `secondary` ở Dark Mode trong cùng một state active (ví dụ cấm `text-[var(--color-primary)] dark:text-[var(--color-secondary)]`).
  - Mọi trạng thái active, highlight, focus, `.btn-secondary`, badge `primary`, `avatar` đều thống nhất dùng `--color-primary` ở cả Light & Dark Mode.
  - `--color-secondary` chỉ dùng cho cặp màu thương hiệu (logo, chữ `Web3`), gradient kép (`btn-primary`, `aura-glow`, `empty-state`) và các biến thể riêng `secondary`/`info` (nhất quán màu ở cả 2 chế độ).

### 2.2. Ánh xạ biến màu & Tokens trong Tailwind CSS v4 `@theme`

```css
@theme {
  --font-sans:
    'Quicksand', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  --font-display:
    'Quicksand', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;

  --color-primary: var(--dynamic-primary, #ff00dd);
  --color-secondary: var(--dynamic-secondary, #8000ff);

  --radius-xl: 15px;
  --radius-2xl: 15px;
  --radius-3xl: 15px;
  --radius-4xl: 15px;

  --animate-toast-in: toastSlideIn 250ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-popover-in: popoverIn 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-drawer-backdrop-in: drawerFadeIn 250ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-drawer-backdrop-out: drawerFadeOut 250ms ease-in forwards;
  --animate-modal-in: modalZoomIn 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-modal-backdrop-in: modalBackdropFadeIn 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-scale-up: scaleUp 0.15s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  --animate-otp-caret: otp-caret-blink 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  --animate-fade-in: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  --animate-progress-striped: progress-stripe-move 1s linear infinite;
  --animate-progress-indeterminate: progress-indeterminate 1.8s
    cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
}
```

### 2.3. Màu nền (Background Colors)

- **Chế độ Sáng (Light Mode)**:
  - Nền ứng dụng (Body bg): Slate-50 (`#f8fafc`).
  - Nền thẻ (Card bg): Trắng mờ Glassmorphism hoặc trắng đặc (`bg-white/60` hoặc `bg-white`).
- **Chế độ Tối (Dark Mode)**:
  - Nền ứng dụng (Body bg): Slate-950 siêu tối (`#030712`).
  - Nền thẻ (Card bg): Slate-900 trong suốt hoặc Slate-950 (`bg-slate-900/60` hoặc `bg-slate-950`).

---

## 3. Bố cục, Khung chứa & Hệ thống Form Label (Layout, Containers & Form Standards)

Để giao diện cân đối, nhất quán và hiển thị hoàn hảo trên mọi kích thước màn hình kể cả UltraWide (2K/4K/49-inch):

- **Chiều rộng tối đa (Max Width Constraint)**: Toàn bộ trang Dashboard, Showcase Cards, và các trang tính năng đều được bọc trong container giới hạn:
  - **Class**: `max-w-[1530px] mx-auto w-full px-4 sm:px-6`
  - Đảm bảo giao diện luôn được căn giữa màn hình và tối ưu hóa diện tích hiển thị.
- **Cột & Lưới (Grid & Flex System)**:
  - Sử dụng CSS Grid linh hoạt: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6` để hiển thị các Showcase Card.
  - Layout hai cột chính (Sidebar + Nội dung chính): Sidebar rộng `w-64` cố định trên Desktop, thu gọn/chuyển thành Drawer trên Mobile.
- **Quy Chuẩn Nhãn Trường Nhập Liệu (Form Label & Form Field Standardization)**:
  - **Utility `.form-label` Toàn Cục**:
    ```scss
    @mixin form-label-base {
      @apply block text-xs font-semibold text-slate-500 dark:text-slate-400 normal-case tracking-normal select-none;
    }

    @utility form-label {
      @include form-label-base;
    }
    ```
  - **Quy tắc Selector `.form-field`**:
    ```scss
    @utility form-field {
      @apply flex flex-col gap-2 w-full;

      & > label,
      & > div > label:not(.group):not([class*='custom-']):not(.sr-only),
      .form-label {
        @include form-label-base;
      }
    }
    ```
  - **Quy định sử dụng Label**:
    - Form mới: Ưu tiên dùng `<app-form-field>` (`src/app/shared/components/form-field/`) — bọc mọi control (`<app-custom-input>`, `<app-custom-select>`, `<app-custom-date-picker>`, `<app-tab-group>`...), tự động tái sử dụng `.form-field` và `.form-label`, hỗ trợ `required`, `hint`, `error`, slot `[labelAction]`, và tự động liên kết `label[for]` ↔ `input[id]` cùng trạng thái lỗi qua `FORM_FIELD_CONTEXT`.
    - Trường form tiêu chuẩn (tương thích ngược): Bọc thẻ `<label>` và ô nhập liệu bên trong `.form-field`.
    - Khi label nằm trong header flexbox mở rộng (có badge hoặc icon), bộ selector của `.form-field` tự động nhận diện.
    - Khi label nằm ngoài `.form-field` (như trong Modal xác nhận xóa, nhãn tiêu đề trong Custom DateTime Range, Speed Selector, Card options), **bắt buộc** gán class `form-label` hoặc `<span class="form-label">` để đồng bộ 100% typography.
- **Form Controls Utilities**:
  ```scss
  @mixin form-control-base {
    @apply w-full text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800/40 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 placeholder:text-sm placeholder:font-normal placeholder:font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20;
  }
  @utility form-input {
    @include form-control-base;
    @apply h-[42px] px-4;
  }
  @utility form-input-password {
    @apply pr-11;
  }
  @utility form-textarea {
    @include form-control-base;
    @apply py-3 px-4 transition-[background-color,box-shadow] duration-200 resize-none;
  }
  @utility search-input {
    @include form-control-base;
    @apply h-[42px] pl-9 pr-4 transition-[background-color,box-shadow] duration-200;
  }
  @utility tab-group {
    @apply h-[42px] flex items-center gap-1 bg-slate-100 dark:bg-slate-950/40 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40 overflow-x-auto flex-nowrap shrink-0 max-w-full select-none;
  }
  ```

### 3.5. Quy Chuẩn Đồng Bộ Giao Diện Placeholder Toàn Cục & Kế Thừa Form Components

- **Kích Thước & Kiểu Chữ Cố Định Cho Placeholder (100% Cấm Lệch Kích Thước)**:
  - Toàn bộ chữ gợi ý (`placeholder`) trên tất cả các trường form, ô nhập liệu (`input`), vùng văn bản (`textarea`) bắt buộc phải tuân theo quy chuẩn cố định:
    - **Cỡ chữ**: Cố định chính xác `0.875rem !important` (14px / `text-sm`) trên 100% các ô nhập liệu.
    - **Độ đậm**: Cố định `font-weight: 400 !important` (`font-normal` thanh thoát, đúng vai trò văn bản gợi ý, tương phản rõ rệt với ký tự thực tế người dùng nhập là `font-semibold` / 600).
    - **Phông chữ**: `font-family: var(--font-sans) !important`.
    - **Màu sắc**: Chuẩn Slate-400 (`rgb(148 163 184)`) ở Light Mode và Slate-500 (`rgb(100 116 139)`) ở Dark Mode.
  - **Quy tắc CSS toàn cục bắt buộc (Global CSS Rule trong `styles.scss`)**:
    ```scss
    ::placeholder,
    ::-webkit-input-placeholder,
    ::-moz-placeholder,
    :-ms-input-placeholder {
      font-size: 0.875rem !important;
      font-weight: 400 !important;
      font-family: var(--font-sans) !important;
      color: rgb(148 163 184) !important;
      letter-spacing: normal !important;
      text-transform: none !important;
      line-height: normal !important;
    }
    html.dark ::placeholder,
    html.dark ::-webkit-input-placeholder,
    html.dark ::-moz-placeholder,
    html.dark :-ms-input-placeholder {
      color: rgb(100 116 139) !important;
    }
    ```
- **Cấm Gán Class Kích Thước Tùy Tiện Gây Vỡ Layout Placeholder**:
  - Nghiêm cấm gán các class tùy tiện như `customClass="!text-base"` hoặc `class="... text-xs"` lên các input/textarea thông thường, tránh làm placeholder bị to đùng hoặc co nhỏ lệch lạc.
- **Kế Thừa Component Có Sẵn (Reuse Standard Components)**:
  - **Bắt buộc kế thừa** `<app-custom-input>` và `<app-custom-search-input>` cho toàn bộ các ô nhập liệu văn bản, mật khẩu, số, vùng soạn thảo (`textarea`), ô tìm kiếm.
  - Tuyệt đối không viết thẻ `<input>` hoặc `<textarea>` thô bên ngoài component dùng chung.

---

## 4. Bo góc & Đường viền (Border Radius & Borders)

- **Giới hạn Bo góc tối đa (Border Radius Constraint)**: Cap tối đa độ bo góc của các thẻ, ô nhập liệu và khung chứa là **`15px`**.
  - **CSS Variable Overrides**:
    ```css
    --radius-xl: 15px;
    --radius-2xl: 15px;
    --radius-3xl: 15px;
    --radius-4xl: 15px;
    ```
  - Nút bấm, ô nhập liệu sử dụng `rounded-xl` hoặc `rounded-2xl` (tương đương tối đa `15px`).
- **Đường viền (Borders)**:
  - Đường viền 1px mảnh mờ hiện đại theo phong cách Glassmorphism:
    - Chế độ Sáng: `border border-slate-200/60` hoặc `border-slate-200/50`.
    - Chế độ Tối: `dark:border-slate-800/60` hoặc `dark:border-slate-800/50`.
  - **Nút bấm inline & Cancel Button**: Toàn bộ nút inline, nút cancel, dropdown menu triggers sử dụng đồng bộ `border border-slate-200/60 dark:border-slate-800/60 shadow-xs`.
  - **Phẳng hóa giao diện (Flat Design)**: Tuyệt đối **không dùng** các đường kẻ vạch nằm ngang (`border-t`) để chia cắt tiểu mục. Sử dụng khoảng cách dọc đồng bộ (`space-y-6`) để tạo sự mạch lạc tự nhiên.

---

## 5. Hiệu Năng Chuyển Động, Bóng Đổ & Hoạt Ảnh (Transitions, Shadows & Motion)

### 5.1. 🚫 QUY TẮC VÀNG VỀ CSS TRANSITION & HIỆU NĂNG 60-120FPS

Để đảm bảo hiệu năng cực đại, không gây lag CPU, giật khung hình hay layout shifts:

1. **CẤM HOÀN TOÀN `transition-all` VÀ `transition-colors`**:
   - `transition-all` buộc trình duyệt phải theo dõi tất cả các thuộc tính CSS trên từng frame render.
   - `transition-colors` âm thầm kích hoạt chuyển động cho cả `color`, `border-color`, gây reflow và trễ thị giác.
   - **Bắt buộc** khai báo danh sách thuộc tính cụ thể, ví dụ:
     - Nút bấm: `transition-[transform,scale,background-color,background-image,box-shadow,opacity] duration-200` (đã loại bỏ thuộc tính `color` để màu chữ phản hồi tức thì, loại bỏ trễ chuyển màu)
     - Ô nhập liệu / Input: `transition-[transform,scale,background-color,background-image,box-shadow,opacity] duration-200`
     - Tooltip: `transition-[opacity,transform] duration-150`
2. **CẤM TUYỆT ĐỐI TRANSITION CHO `color`, `border` VÀ `padding`**:
   - Chuyển màu chữ (`color`), màu/độ dày viền (`border`, `border-color`, `border-width`) hoặc đệm lề (`padding`, `padding-*`) tạo ra chi phí reflow & rasterization đắt đỏ và trễ thị giác.
   - Loại bỏ transition cho `color`, `border` và `padding` giúp phản hồi visual của text, nút bấm và thẻ tức thì và sắc nét.
3. **Whitelist các thuộc tính được phép transition**:
   - `transform`, `translate`, `scale`, `rotate`, `background-color`, `background-image`, `box-shadow`, `opacity`, `width`, `height`, `stroke-dashoffset`, `grid-template-rows`, `left`, `top`, `border-radius`, `filter`. (Tuyệt đối không đưa `color` vào whitelist).
4. **Quy tắc Tailwind CSS v4 cho `translate`, `scale`, `rotate`**:
   - Trong Tailwind v4, các class `translate-*` / `-translate-*`, `scale-*` và `rotate-*` biên dịch ra thuộc tính CSS độc lập (`translate`, `scale`, `rotate`) thay vì `transform`.
   - Khi dùng `transition-[...]` tùy chỉnh kết hợp với hiệu ứng hover/active/state của các class trên, **bắt buộc** liệt kê đúng thuộc tính tương ứng (`translate`, `scale`, `rotate`), hoặc ưu tiên `transition-transform` (trong Tailwind v4 đã bao gồm đủ `transform, translate, scale, rotate`).

### 5.2. Hoạt Ảnh Avatar & Avatar Group Motion Standard (Kiến Trúc Chống Giật & Siêu Mượt 60-120fps)

Áp dụng cho `AvatarComponent` (Single Avatar, Avatar Group Stack & `+N Counter`):

- **Kiến Trúc Phân Tách Trigger Container Tĩnh & Motion Canvas**:
  - **Trigger Wrapper (Bên ngoài)**: Thẻ nhận hover (`group/avatar`, `group/stack-item`, `group/stack-counter`) cố định 100% trong luồng layout, không nhận `translate-y` hay `scale`, mở rộng vùng hit-test an toàn `p-1.5 -m-1.5` trên Single Avatar và `hover:z-30` trên Avatar Stack.
  - **Motion Canvas (Bên trong)**: Thẻ con bên trong đảm nhiệm toàn bộ chuyển động đồ họa với `transform-gpu transition-[transform,translate,scale] duration-500 ease-[cubic-bezier(0.34,1.25,0.64,1)]` (counter thêm `background-color`).
  - **Lợi ích cốt lõi**: Do Trigger Wrapper đứng yên tuyệt đối, con trỏ chuột không bao giờ bị rơi ra khỏi Hitbox khi avatar bay lên hay phóng to, triệt tiêu 100% hiện tượng mất/nhận hover lặp vô tận (Boundary Jitter/Flicker Loop) mà vẫn giữ trọn vẹn hiệu ứng nảy bồng bềnh siêu mượt.
- **GPU Acceleration**: Sử dụng `transform-gpu` chống vỡ pixel / răng cưa khi phóng to.
- **Đường cong đàn hồi cao cấp (Spring Physics 500ms)**:
  - `duration-500 ease-[cubic-bezier(0.34,1.25,0.64,1)]` tạo hiệu ứng nảy nhẹ tinh tế 25%, bồng bềnh tự nhiên và êm dịu.
- **Single Avatar Motion**:
  - Motion Container: `group-hover/avatar:-translate-y-1.5 group-hover/avatar:scale-110 active:scale-95`
  - Đồng bộ status dot: `group-hover/avatar:scale-110` cùng easing spring.
  - Không dùng hover shadow (`shadow-xl` / `shadow-primary/25`) trên avatar để giữ bề mặt phẳng, sạch.
- **Avatar Group Items & `+N Counter` Motion**:
  - Motion Container: `group-hover/stack-item:-translate-y-2 group-hover/stack-item:scale-110 active:scale-95` (không dùng hover shadow)
  - Bộ đếm `+N` dùng nền đặc 100% (`bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-100`, hover `bg-slate-200 dark:bg-slate-700`), không dùng `bg-primary/10` xuyên thấu và không dùng `border` lồng trong `ring-2`.
  - Đệm lề an toàn: `py-2 px-1` tránh bị cắt khi nâng/phóng to.

### 5.3. Hệ Thống Phát Sáng Aura Glow & Gradient Conic

Được định nghĩa trong `src/styles.scss` phục vụ thẻ Web3 cao cấp:

- **Tokens**: `.aura-wrapper`, `.aura-glow`, `.aura-border`, `.aura-content`, `@property --aura-angle`.
- **Gradients**: `.gradient-primary`, `.gradient-secondary`, `.gradient-dual`, `.gradient-rainbow`, `.gradient-holo`, `.gradient-gold`, `.gradient-silver`, `.gradient-glow`.
- Tự động tạm dừng animation khi container có class `.is-paused` để tiết kiệm GPU.

### 5.4. Hoạt Ảnh Tương Tác Click (Active State) & Ripple

- Click (Active): `active:scale-[0.98]` hoặc `active:scale-95`.
- Ripple Effect (`appRipple`): Tự động tính toán vị trí click và hiệu ứng gợn sóng qua `.app-ripple-element` với biến tùy chỉnh `--ripple-duration` và `--ripple-opacity`.

---

## 6. Đặc Tả Chi Tiết Thành Phần Giao Diện (Web3 UI Component Specifications)

### 6.1. Thiết kế Kính mờ (Glassmorphism Surfaces)

#### 6.1.1. Hệ thống Glass Surface 3 cấp toàn cục

Các bề mặt nổi sử dụng các utility toàn cục trong `src/styles.scss`:

```scss
@utility glass-popover {
  @apply bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl shadow-lg shadow-slate-900/10 dark:shadow-slate-950/50;
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
}

@utility glass-dialog {
  @apply bg-white/98 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl shadow-slate-900/15 dark:shadow-slate-950/60;
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
}

@utility glass-header {
  @apply bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl;
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
}
```

- `glass-popover`: Custom Select, Date Picker, DateTime Range, menu chọn giờ/phút, Dropdown Menu, nested submenu, Language Selector, Network Selector, Account Dropdown, Popover / Popconfirm, dropdown gợi ý của Chip Input, Autocomplete và popover Color Picker (viền đồng bộ `border-slate-200/80 dark:border-slate-800/80`).
- `glass-dialog`: Modal, Modal Wrapper, Confirm Modal, Delete Confirm Modal, Command Palette (`Ctrl+K`), Drawer, mobile sidebar và modal xem trước File Upload / Image Lightbox. Trực tiếp áp dụng `bg-white/98 dark:bg-slate-900/95 backdrop-blur-xl` (độ trong suốt chuẩn: Light mode 98%, Dark mode 95%) tạo hiệu ứng kính mờ (Frosted Glass) đồng bộ, không dùng layer con `-z-10` tránh lỗi Stacking Context âm trên Chromium.
- `glass-header`: sticky header; không dùng shadow cho header.

#### 6.1.2. Quy tắc Backdrop Root và Popover lồng nhau

- Không đặt popover cần blur bên trong phần tử cha có `filter`, opacity animation hoặc transform animation vĩnh viễn.
- Glass background của sticky header là layer `absolute inset-0` độc lập. Nội dung header và dropdown nằm ở sibling layer `relative` để dropdown blur trực tiếp nội dung trang.
- Nested submenu của `app-dropdown-menu` render ngang hàng với menu cha, không nằm bên trong surface có `backdrop-filter`.

#### 6.1.3. Drawer và Mobile Sidebar Motion

- Click overlay bên ngoài Drawer/mobile sidebar phải đóng component; click bên trong surface không đóng.
- Drawer giữ DOM trong 250-300ms khi đóng: drawer trượt ra ngoài, bottom drawer trượt xuống và overlay fade-out trước khi tháo DOM.
- Mobile sidebar có trạng thái đóng ngay trong CSS mặc định: shell `visibility: hidden`, backdrop `opacity: 0`, panel `translateX(-100%)`. Chỉ modifier `--open` mới hiển thị panel.

### 6.2. Backdrop Overlay cho Modal & Drawer

- **Màu sắc**: `bg-black/40` thống nhất toàn hệ thống.
- **Hoạt ảnh**: Gán `animate-modal-backdrop-in` (`opacity: 0` $\rightarrow$ `opacity: 1`, `200ms cubic-bezier(0.16, 1, 0.3, 1)`).
- **Hiệu năng**: Không dùng `backdrop-blur-*` trên overlay toàn màn hình để tối ưu hiệu năng đồ họa trên mọi thiết bị.

### 6.3. Kiến Trúc Modal Động & Quy Chuẩn Hoạt Ảnh Zoom In Toàn Cục (Modal Zoom-In Standard)

- **Cơ chế điều khiển**: Điều khiển qua `ModalService` và `ModalRef`. Không dùng native `alert` / `confirm` của trình duyệt.
- **Quy Chuẩn Hiệu Ứng Zoom In Bắt Buộc**: 100% modal trong hệ thống (bao gồm `ModalComponent`, `ModalWrapperComponent`, `ConfirmModalComponent`, `DeleteConfirmModalComponent`, Preview Modal của `FileUploadComponent`, và mọi dynamic modal mở qua `ModalService.open()`) **bắt buộc** phải áp dụng hiệu ứng **Zoom In** khi hiển thị:
  - **Khung Dialog (`glass-dialog`)**: Gán class `animate-modal-in`.
    - **Keyframe `modalZoomIn`**: Chuyển đổi từ `opacity: 0; transform: scale(0.92);` sang `opacity: 1; transform: scale(1);`.
    - **Thời lượng & Easing**: `200ms cubic-bezier(0.16, 1, 0.3, 1)` với tâm co giãn `transform-origin: center center`.
    - **Tối ưu phần cứng**: Khai báo `will-change: transform, opacity`, đảm bảo hoạt ảnh hiển thị tức thì, mượt mà 60-120fps không lag giật.
  - **Khung Nền Backdrop (Overlay)**: Gán class `animate-modal-backdrop-in` kết hợp `bg-black/40` với hoạt ảnh fade in mượt mà `opacity: 0` $\rightarrow$ `opacity: 1` (`200ms cubic-bezier(0.16, 1, 0.3, 1)`).
  - **Padding Vùng Cuộn Modal**: Đặt padding ngang và padding đáy (`px-5 sm:px-6 ... pb-5 sm:pb-6` hoặc `px-6 ... pb-6`) **bên trong** vùng cuộn `overflow-y-auto` (không đặt trên container `.glass-dialog` bên ngoài) để không cắt mất `box-shadow` của các button ở cuối modal.

### 6.4. Hệ Thống Nút Bấm Toàn Diện (Button System Token Catalog)

Tất cả các nút đều kế thừa `.btn` cơ sở với `select-none`, `cursor-pointer` và GPU-optimized transition:

| Class Nút                      | Mục đích & Đặc điểm Visual                                                                                                                                                                               |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.btn-primary`                 | Nút hành động chính: gradient từ `--color-primary` sang `--color-secondary`, text trắng, `hover:opacity-90 shadow-xs` (không dùng shadow màu phát sáng).                                                 |
| `.btn-secondary`               | Nút phụ trợ thương hiệu: nền mờ `bg-primary/[0.08]` (dark: `bg-primary/[0.15]`), viền `border-primary/[0.20]` (dark: `border-primary/[0.35]`), chữ màu thương hiệu `text-primary` đồng bộ cả Light/Dark. |
| `.btn-danger`                  | Nút nguy hiểm / Xóa: `bg-rose-500 hover:bg-rose-600 text-white shadow-xs`.                                                                                                                               |
| `.btn-danger-light`            | Nút cảnh báo nhẹ: `bg-rose-500/[0.08] border border-rose-500/20 text-rose-600 dark:text-rose-300 shadow-xs`.                                                                                             |
| `.btn-cancel`                  | Nút hủy / Đóng: `bg-slate-200/90 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-800/50 shadow-xs`.                                                    |
| `.btn-ghost`                   | Nút trong suốt không viền: `bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300`.                                                                            |
| `.btn-success`                 | Nút thành công / Xác nhận: `bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs`.                                                                                                                   |
| `.btn-info`                    | Nút thông tin: `bg-blue-600 hover:bg-blue-700 text-white shadow-xs`.                                                                                                                                     |
| `.btn-outline` / `.btn-reload` | Nút viền tinh giản: nền trắng / slate-950, viền slate mảnh, hover đổi màu primary, `shadow-2xs`.                                                                                                         |
| `.btn-close` / `.btn-close-sm` | Nút đóng icon (X): kích thước 32px / 28px tròn hoặc bo góc vuông mềm, `active:scale-95`.                                                                                                                 |

**Modifiers Kích cỡ Nút**:

- `.btn-sm`: `px-3 py-1.5 text-xs rounded-lg gap-1`
- `.btn-md`: `px-4 py-2.5 text-sm rounded-xl gap-1.5`
- `.btn-lg`: `px-6 py-3.5 text-base rounded-[12px] gap-2 font-extrabold`
- Nút trải dài toàn chiều rộng: dùng trực tiếp utility Tailwind `w-full justify-center`.

### 6.5. Biểu Tượng Vector SVG & Logo (100% NO Raw Emojis)

- **Quy tắc bắt buộc**: Tuyệt đối không dùng Emoji thô trong UI (☕, 🛒, 💵, 🏦...).
- Sử dụng 100% inline SVG icons tối ưu qua `<app-icon name="...">` với độ dày nét mặc định thống nhất **`strokeWidth = '2'`**.
- Logo (`<app-logo>`) giữ cặp màu thương hiệu `#ff00dd` / `#8000ff`, **không** dùng lớp `blur` glow hay hiệu ứng xoay vô hạn.
- Không lạm dụng icon trang trí `sparkles` hay `animate-pulse` trên các phần tử không phải trạng thái live.

### 6.6. Multi-Language Selector (`LanguageSelectorComponent`)

- **Biến thể `compact`**: Dùng cho Navbar / Header, layout dạng `inline-block`.
- **Biến thể `full`**: Dùng cho Sidebar và Form Showcase.
  - Host binding: `[class.w-full]="variant === 'full'"`, `[class.block]="variant === 'full'"`.
  - Container trigger: `w-full flex items-center justify-between` với text tên ngôn ngữ bọc `min-w-0 truncate`.
  - Popover dropdown: `absolute left-0 right-0 w-full min-w-[220px]`, tiêu đề mục có `whitespace-nowrap` đảm bảo không bị co hẹp làm gãy chữ hay cắt cụt tên ngôn ngữ ("Tiếng Việt", "English").

### 6.7. Custom Checkbox & Custom Radio (`items-center` Standard)

- **Căn chỉnh trục dọc**: Cả `<app-custom-checkbox>` và `<app-custom-radio>` phải sử dụng `items-center` trên thẻ bọc:
  ```html
  <label class="group flex items-center gap-3 cursor-pointer select-none" ...></label>
  ```
- **Tuyệt đối không dùng**: `items-start` kết hợp đệm lề bù trừ `pt-0.5` (tránh hiện tượng lệch tâm so với văn bản khi đứng cạnh nhau hoặc trong bảng dữ liệu).
- Hỗ trợ đầy đủ Angular `ControlValueAccessor`, Signal state, disabled state và trạng thái error.

### 6.8. Component Đo Tiến Trình & SVG Gauges (`ProgressComponent`)

Hỗ trợ 4 kiểu hiển thị: `bar`, `segmented`, `circle` (vòng tròn), `semicircle` (bán nguyệt):

- **SVG Gauge Native ViewBox**:
  - Dạng `circle`: Sử dụng native `<svg viewBox="0 0 100 100">`
  - Dạng `semicircle`: Sử dụng native `<svg viewBox="0 0 100 58">`
  - **Lưu ý kỹ thuật**: Không dùng `<app-icon>` để bọc SVG gauge vì `app-icon` bị ràng buộc kích thước cố định 20px x 20px trong `index.html`.
- **Quy tắc hiển thị Header/Label**:
  - Tiêu đề trên đỉnh (`label`, `showValue`) **chỉ hiển thị khi `type === 'bar'`**.
  - Các dạng `circle` và `semicircle` hiển thị phần trăm và nhãn ở chính giữa tâm hoặc chân vòm.
- **Tối ưu Transition Gauge**:
  - Chỉ animate duy nhất thuộc tính độ lệch nét vẽ: `transition-[stroke-dashoffset] duration-500 ease-out`.

### 6.9. Code Block & Syntax Highlighting (`CodeBlockComponent`)

- **Container Queries (`@container`)**: Khung `.code-block-container` khai báo `@container` để tự thích ứng với các layout chia cột (grid 2 cột trên Desktop) hoặc màn hình nhỏ.
- **Tab Bar cuộn ngang mượt mà**: Container tab có `min-w-0 flex-1 overflow-x-auto no-scrollbar scroll-smooth`, nhãn tên file hỗ trợ truncate an toàn.
- **Nút Action Responsive**: Nút Wrap và Copy sử dụng `hidden @[440px]:inline` cho text, tự động chuyển thành Icon-only khi chiều rộng < 440px giúp tiết kiệm 100px chiều ngang mà vẫn giữ Tooltip đầy đủ.
- **Hệ thống Syntax Token Chuẩn Toàn Cục**:
  - `.tok-keyword`: Tím sáng (`text-violet-600 dark:text-violet-400 font-semibold`)
  - `.tok-string`: Xanh lá (`text-green-700 dark:text-green-400`)
  - `.tok-comment`: Slate mờ (`text-slate-500 italic`)
  - `.tok-number`: Cam (`text-orange-700 dark:text-orange-400`)
  - `.tok-function`: Xanh da trời (`text-sky-600 dark:text-sky-400`)
  - `.tok-decorator`: Hồng tím (`text-pink-600 dark:text-pink-400 font-medium`)
  - `.tok-tag`: Đỏ hồng (`text-rose-600 dark:text-rose-500 font-semibold`)
  - `.tok-attr`: Cyan (`text-cyan-600 dark:text-cyan-400`)

### 6.10. Hệ Thống Hộp Thông Báo & Cảnh Báo (Alert System)

Hỗ trợ 4 cấp độ thông điệp: `info`, `success`, `warning`, `error` với 3 phong cách visual:

- `-soft`: Nền nhạt dịu mắt (`bg-*-100 dark:bg-*-950/85`).
- `-accent`: Viền trái đậm 4px (`border-l-4 border-l-*-600 dark:border-l-*-400`).
- `-bordered`: Viền nổi bật toàn khung (`border-*-400/60 dark:border-*-600/60`).

### 6.11. Quy Tắc Angular Custom Component Host Display

- **Bắt buộc**: Mọi Angular custom component (ví dụ: `app-custom-switch`, `app-custom-select`, `app-custom-date-picker`, `app-custom-checkbox`, `app-custom-radio`, `app-progress`, `app-drawer`, v.v.) phải thiết lập:
  ```css
  :host {
    display: block;
  }
  ```
  Nhằm loại bỏ hành vi mặc định `display: inline` của trình duyệt khiến phần tử bỏ qua margin/padding dọc trong flex/grid layout.

### 6.12. Hệ Thống Phân Tầng Z-Index & Bảng Trượt Slide-Over (`DrawerComponent`)

Nhằm đảm bảo 100% các thành phần cố định (Fixed/Sticky), menu trượt, hộp thoại (Modal/Dialog), và thông báo nổi (Toast) hiển thị đúng lớp, không bị giam cầm Stacking Context và không bị Sidebar/Header che lấp:

1. **Bảng Quy Chuẩn Z-Index Toàn Hệ Thống**:
   - **Cấp độ 1 (Base/Page Content)**: `z-0` đến `z-10` (Thẻ card, văn bản, nút bấm, avatar stack với `isolate` và `hover:z-10`).
   - **Cấp độ 2 (Sticky Header)**: `sticky top-0 z-40` (Header luôn nổi trên nội dung cuộn trang).
   - **Cấp độ 3 (Desktop Sidebar)**: `fixed inset-y-0 left-0 z-50` (Sidebar cố định lề trái trên Desktop).
   - **Cấp độ 4 (Drawer & Slide-over Panels)**: `fixed inset-0 z-[60]` (Drawer trượt ra từ lề phải, lề trái hoặc đáy màn hình, luôn phủ đè lên trên cả Sidebar và Header).
   - **Cấp độ 5 (Modal / Dialog / Image Lightbox / Command Palette)**: `fixed inset-0 z-[70]` (Hộp thoại xác nhận, modal form mở ở giữa màn hình, command palette `Ctrl+K`, có thể nổi trên Drawer).
   - **Cấp độ 5.5 (Portal Popover / Popconfirm)**: `fixed z-[75]` (Popover/Popconfirm render qua `document.body` portal, luôn nổi gọn trên Drawer và Modal khi kích hoạt từ bên trong).
   - **Cấp độ 6 (Mobile Sidebar Menu)**: `fixed inset-0 z-[80]` (Menu điều hướng trên màn hình cảm ứng/di động).
   - **Cấp độ 7 (Toast Notifications)**: `fixed z-[9999]` (Thông báo hệ thống góc màn hình, luôn hiển thị ở tầng cao nhất).

2. **Quy Tắc Tuyệt Đối Về Thẻ Bọc Router Outlet (`app.html`)**:
   - **Cấm đặt `relative z-0` hoặc `transform`** trên thẻ cha bọc `<router-outlet>`.
   - Bất kỳ `z-index` cố định nào đặt trên container router-outlet sẽ tạo ra một Local Stacking Context cô lập, khiến toàn bộ các component con (như `<app-drawer>`, `<app-modal>` đặt trong template trang) bị khóa ở mức $z=0$ và bị chìm bên dưới Sidebar (`z-50`) và Header (`z-40`).

3. **Quy Chuẩn Bảng Trượt (`DrawerComponent`)**:
   - **Backdrop Container**: `class="drawer-backdrop fixed inset-0 z-[60] flex"` kết hợp với class căn lề `justify-end` (Right), `justify-start` (Left), hoặc `items-end justify-center` (Bottom).
   - **Backdrop Overlay**: `class="absolute inset-0 bg-black/40"` hỗ trợ đóng khi click ra ngoài và hoạt ảnh `animate-drawer-backdrop` / `animate-drawer-backdrop-out`.
   - **Slide Animations**:
     - Right: `animate-drawer-right` (trượt vào từ phải qua) / `animate-drawer-right-out`.
     - Left: `animate-drawer-left` (trượt vào từ trái qua) / `animate-drawer-left-out`.
     - Bottom: `animate-drawer-bottom` (trượt lên từ đáy) / `animate-drawer-bottom-out` (bo góc đỉnh `rounded-t-[15px] max-h-[85vh]`).

---

### 6.13. Tab Group & Quy Chuẩn Màu Nền Phân Tầng (TabGroupComponent Specification)

Áp dụng cho `TabGroupComponent` (`app-tab-group`):

- **Mục đích & Ứng dụng**: Dùng cho toàn bộ các thanh điều hướng tab, bộ chọn tốc độ giao dịch (`tx-speed-selector`), showcase components và các nhóm lựa chọn trạng thái (segmented controls).
- **Thanh trượt động (Animated Pill Slider)**:
  - Tích hợp sliding indicator chuyển động ngang GPU-accelerated với dynamic offset (`offsetLeft`, `offsetWidth`).
  - Easing: `transition-[left,width] duration-300 ease-out`.
- **Quy Chuẩn Màu Nền & Đồng Bộ Form Controls (Background & Elevation Hierarchy Standard - BẮT BUỘC)**:
  - Khung bao ngoài kế thừa đồng bộ 100% với hệ thống form controls (`@mixin form-control-base`):
    - **Chế độ Sáng (Light Mode)**: Nền rãnh `bg-slate-100`, viền `border border-slate-200/40`.
    - **Chế độ Tối (Dark Mode)**: Nền rãnh mờ `dark:bg-slate-950/40`, viền `dark:border-slate-800/40` (hoàn toàn đồng bộ màu sắc và độ trong suốt với các ô nhập liệu kề bên như Custom Date Picker, Custom Input, Custom Select).
  - Con trượt Pill (`tab-group-pill`):
    - **Light Mode**: Nền trắng tinh `bg-white`, viền `border border-slate-200/40`, đổ bóng nhẹ `shadow-sm`.
    - **Dark Mode**: Nền `dark:bg-slate-800`, viền sáng nhẹ `dark:border-slate-700/50`, đổ bóng tối `dark:shadow-slate-950/40`. Nổi gồ lên như phím bấm vật lý 3D cao cấp.
- **Trạng thái Tab Items**:
  - Tab đang kích hoạt (Active): Chữ đậm `font-black`, màu thương hiệu nổi bật (`text-[var(--color-primary)]`) đồng bộ ở cả Light/Dark Mode.
  - Tab chưa kích hoạt: Chữ màu trung tính `text-slate-500 hover:text-slate-800 dark:hover:text-slate-200`.
  - Badge:
    - Active: `bg-[var(--color-primary)]/10 text-[var(--color-primary)] dark:bg-[var(--color-primary)]/20`.
    - Inactive: `bg-slate-200/50 dark:bg-slate-800 text-slate-400 dark:text-slate-500`.
- **Hệ Thống Kích Cỡ Đa Dạng (`size: 'sm' | 'md' | 'lg'`, mặc định `md`)**:
  - Hỗ trợ tham số `@Input() size: 'sm' | 'md' | 'lg' = 'md'`:
    - **`sm` (Small)**: Container cao `h-[34px] p-0.5 rounded-lg gap-1`, pill `top-0.5 bottom-0.5 rounded-md`, tab item `h-7 px-2.5 rounded-md text-xs gap-1`, icon `w-3.5 h-3.5`, badge `text-[9px] px-1 py-0 rounded`.
    - **`md` (Medium - Mặc định)**: Container cao `h-[42px] p-1 rounded-xl gap-1`, pill `top-1 bottom-1 rounded-lg`, tab item `h-8 px-3.5 rounded-lg text-xs gap-1.5`, icon `w-4 h-4`, badge `text-[10px] px-1.5 py-0.2 rounded-lg`.
    - **`lg` (Large)**: Container cao `h-[50px] p-1.5 rounded-[14px] gap-1.5`, pill `top-1.5 bottom-1.5 rounded-[10px]`, tab item `h-[38px] px-4.5 rounded-[10px] text-sm font-bold gap-2`, icon `w-4.5 h-4.5`, badge `text-xs px-2 py-0.5 rounded-lg`.

---

### 6.14. Popover & Popconfirm (`PopoverComponent`, `PopconfirmComponent`)

- **Kiến trúc Portal**: Render khung nổi bằng `ViewContainerRef.createEmbeddedView` gắn trực tiếp vào `document.body` với `fixed z-[75]` để tránh bị cắt bởi `overflow-hidden` của thẻ/bảng và tránh lỗi lồng `backdrop-filter`.
- **Đồng bộ hệ thống**: Phối hợp trạng thái mở duy nhất qua `DropdownService` (mở Popover/Popconfirm sẽ tự động đóng Dropdown/Popover khác đang mở).
- **Bề mặt & Hoạt ảnh**: Dùng `glass-popover`, `animate-popover-in`, `rounded-[15px]`, `border border-slate-200/80 dark:border-slate-800/80` (mũi tên đồng bộ `bg-white/90 dark:bg-slate-900/85`). Hỗ trợ auto-flip theo viewport (`top`, `bottom`, `left`, `right`), mũi tên căn động theo tâm trigger, `trigger: 'click' | 'hover'` (độ trễ rời chuột 120ms), đóng bằng `Esc` hoặc click ra ngoài.
- **Popconfirm**: Bọc trực tiếp `<app-popover>` (không nhân đôi logic positioning), tái sử dụng `<button app-button size="sm">` và `<app-icon>`, hỗ trợ `variant: 'danger' | 'warning' | 'primary'` và fallback nhãn `common.confirm` / `common.cancel`.

---

### 6.15. Timeline (`TimelineComponent`)

- **Mục đích**: Hiển thị lịch sử giao dịch Web3, nhật ký hoạt động và các mốc sự kiện theo thời gian (khác `app-stepper` vốn dùng cho các bước quy trình thao tác).
- **Biến thể & Bố cục**: Hỗ trợ `mode: 'left' | 'alternate' | 'right'` (`alternate` tự động thu gọn về `left` trên màn hình `< sm`), `lineStyle: 'solid' | 'dashed'`, `size: 'sm' | 'md'`, trạng thái `pending`, tùy chọn `clickable` (`itemClick`), và template tùy biến `[appTimelineItem]`.
- **Kế thừa Design Tokens**: Dùng `<app-icon>`, `<app-badge>` (chỉ cho trạng thái mốc qua `item.badge`), hiệu ứng pulse `animate-step-pulse` cho mốc `active`, flat design không dùng `border-t`. Trường `item.meta` (tx hash / block) hiển thị dạng text phẳng `font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500` (không bọc hộp pill).

---

### 6.16. Command Palette (`CommandPaletteComponent`, `CommandPaletteService`)

- **Mục đích & Tích hợp**: Bảng tìm kiếm nhanh và thực thi lệnh bằng bàn phím (`Ctrl+K` / `Cmd+K`), hỗ trợ đồng thời chế độ điều khiển độc lập (`[isOpen]` / `(isOpenChange)`) và chế độ toàn cục (`[useGlobalService]="true"` qua `CommandPaletteService`, gắn sẵn tại `app.html` và nút mở nhanh trên `HeaderComponent`).
- **Bề mặt & Hoạt ảnh**: Tuân thủ chuẩn Modal Zoom-In (`z-[70]`, backdrop `bg-black/40` + `animate-modal-backdrop-in`/`out`), bề mặt dùng **`glass-dialog rounded-[15px] border border-slate-200/50 dark:border-slate-800/50`** (đồng bộ độ đục kính 98% Light / 95% Dark, `blur(24px)`, `shadow-xl` và viền mảnh giống `modal`, `modal-wrapper`, `delete-confirm-modal`, `drawer`) kết hợp `animate-modal-in`/`out`.
- **Kế thừa & Tương tác**: Tái sử dụng `<app-icon>`, `<app-kbd>`, `<app-empty-state>`; hỗ trợ lọc theo `title`/`subtitle`/`group`/`keywords`, điều hướng bằng `↑`/`↓`, chọn bằng `Enter`, đóng bằng `Esc`. Nhãn phụ `entry.item.badge` (như tên danh mục) hiển thị dạng text mờ căn phải (`text-[11px] font-semibold`), **không** bọc `<app-badge>` pill để danh sách gọn gàng. Tuân thủ chuẩn placeholder toàn cục (14px, `font-normal`, không ghi đè class kích thước).

---

### 6.17. Chip / Tag Input (`ChipInputComponent`)

- **Mục đích**: Nhập nhiều giá trị ngắn (từ khóa, email, địa chỉ ví, mạng lưới) trong 1 khung form chuẩn `.form-control` (nền `bg-slate-100 dark:bg-slate-950/40`, bo góc `rounded-xl`, viền mảnh và focus ring `var(--color-primary)` / error `rose-500`).
- **Kế thừa & Tương thích**: Dùng `<app-badge>` để hiển thị chip, `<app-icon name="close">` cho nút xóa, tích hợp đầy đủ `ControlValueAccessor` và `FORM_FIELD_CONTEXT` (`autoId`, `hasError`, `errorId`, `hintId`, `isRequired`).
- **Tương tác**: Commit bằng `Enter` hoặc ký tự `separators` (mặc định `,`), dán hàng loạt tự tách theo dấu phẩy/xuống dòng, `Backspace` khi input rỗng xóa chip cuối, hỗ trợ `maxTags`, `maxLength`, `allowDuplicates`, `validateFn`. Tuân thủ chuẩn placeholder toàn cục (`14px`, `font-normal`).
- **Tích hợp Autocomplete (`suggestions`)**: Hỗ trợ `[suggestions]` (chuỗi hoặc `ChipSuggestion[]` kèm `icon`, `subtitle`, `badge`) hiển thị qua dropdown portal (`document.body`, `fixed z-[75]`, `glass-popover`, `border border-slate-200/80 dark:border-slate-800/80`, `animate-popover-in`, đồng bộ `DropdownService`). Tự ẩn tag đã chọn, hỗ trợ `allowCustom`, `suggestionsLoading`, `filterSuggestionsLocally`, điều hướng `↑`/`↓`/`Enter`/`Esc`, và giữ focus khi click chọn nhiều mục liên tiếp.

---

### 6.18. Autocomplete / Combobox (`AutocompleteComponent`)

- **Phân biệt với `CustomSelectComponent`**: Cho phép vừa gõ tự do (`allowCustomValue`) vừa chọn gợi ý, hỗ trợ tìm kiếm async API (`filterLocally="false"`, `debounceMs`, `loading` spinner) và hiển thị option giàu thông tin (`icon`, `label`, `subtitle`, `meta`, `badge`).
- **Kiến trúc Portal & Đồng bộ**: Render dropdown bằng `ViewContainerRef.createEmbeddedView` gắn `document.body` (`fixed z-[75]`, `glass-popover`, `border border-slate-200/80 dark:border-slate-800/80`, `animate-popover-in`, `rounded-[15px]`), tự đảo lên trên khi sát đáy viewport, phối hợp đóng/mở với `DropdownService`.
- **Tương tác & Form Integration**: Tích hợp `ControlValueAccessor` và `FORM_FIELD_CONTEXT`, dùng `.form-input` chuẩn, hỗ trợ `↑`/`↓`/`Enter`/`Esc`, nút xóa nhanh `btn-close-sm`.

---

### 6.19. Range Slider (`CustomSliderComponent` — mở rộng 2 đầu kéo)

- **Tương thích ngược**: Giữ nguyên API đơn (`[value]`, `(valueChange)`, `[(ngModel)]` số đơn) khi `range = false`.
- **Chế độ Range (`range = true`)**: Sử dụng 2 thẻ `<input type="range">` native chồng lớp, tự chọn đầu kéo gần điểm `pointerdown` nhất (`activeThumb` đổi `z-20`/`z-10`), hỗ trợ `[rangeValue]`/`(rangeValueChange)` và `ControlValueAccessor` kiểu `[number, number]`, `[minGap]`, `[showValueLabel]`, và `[marks]`.
- **Tối ưu Reactivity**: Các input `min`, `max`, `step`, `marks`, `disabled`, `range` đều được backup bằng Signal để `computed()` phản ứng chính xác dưới `ChangeDetectionStrategy.OnPush`.

---

### 6.20. QR Code (`QrCodeComponent` + `qr-encoder.ts`)

- **Không phụ thuộc thư viện ngoài**: Bộ mã hóa thuần TypeScript (`qr-encoder.ts`) tuân thủ chuẩn **ISO/IEC 18004** (Byte mode UTF-8, ECC `L`/`M`/`Q`/`H`, versions 1–10, đã đối chiếu khớp **0 bit lệch** với thư viện tham chiếu).
- **Hiển thị SVG sắc nét**: Tự chuyển `shape-rendering` giữa `crispEdges` (`dotStyle="square"`) và `geometricPrecision` (`dotStyle="rounded"`). Hỗ trợ logo trung tâm (`showAppLogo` dùng `<app-logo>` hoặc `centerLogoUrl` — khuyến nghị `level="H"`), trạng thái `active` / `loading` / `expired` (kèm nút làm mới), nút `copyable` và `downloadable` (tải SVG).

---

### 6.21. Color Picker (`ColorPickerComponent`)

- **Mục đích**: Chọn màu thương hiệu HSV/HEX và tùy biến trực tiếp hệ thống Dynamic Theme (`--dynamic-primary` / `--dynamic-secondary`).
- **Kiến trúc & Tái sử dụng**: Hỗ trợ cả chế độ nhúng trực tiếp (`inline="true"`) lẫn chế độ nút gọn bọc trong `<app-popover>` (`glass-popover` portal `z-[75]`, đồng bộ `DropdownService`). Tích hợp `ControlValueAccessor`, `FORM_FIELD_CONTEXT`, bảng màu `presets`, kéo mượt 2D Saturation/Value + thanh Hue, ô nhập HEX chuẩn `.form-input` và nút sao chép HEX.

---

### 6.22. Button Group & Split Button (`ButtonGroupComponent`, `SplitButtonComponent`)

- **CSS Utility toàn cục (`src/styles.scss`)**: Sử dụng `.btn-group-attached-h` và `.btn-group-attached-v` để tự động gộp viền (`-ml-px` / `-mt-px`), bỏ bo góc trong và bo tròn hai đầu (`12px`), đồng thời nâng nút hover/focus lên `z-10`.
- **Chế độ Toggle Group**: Truyền `[options]: ButtonGroupOption[]` hỗ trợ chọn đơn hoặc đa chọn (`multiple`), 3 variant (`outline`, `secondary`, `primary`) và 3 kích cỡ (`sm`, `md`, `lg`).
- **Split Button**: Tái sử dụng `<button app-button>` cho hành động chính kết hợp `<app-dropdown-menu [customTrigger]="true">` (`glass-popover`) cho mũi tên mở menu phụ.

---

### 6.23. Image Lightbox / Gallery (`ImageLightboxComponent`)

- **Tái sử dụng trong `FileUploadComponent`**: Thay thế modal xem trước viết cứng trong `file-upload.component.html` bằng `<app-image-lightbox>` để loại bỏ trùng lặp và bổ sung trải nghiệm gallery đầy đủ.
- **Bề mặt & Hoạt ảnh**: Tuân thủ chuẩn Modal Zoom-In (`z-[70]`, backdrop `bg-black/40` + `animate-modal-backdrop-in`/`out`, hộp thoại `glass-dialog rounded-[15px] border border-slate-200/80 dark:border-slate-800/80` + `animate-modal-in`/`out`). Nút chuyển ảnh trái/phải dùng `glass-popover`.
- **Tính năng**: Chuyển ảnh `←`/`→`, zoom (`0.5×`–`3×` bằng nút hoặc con lăn chuột), xoay ±90° (`R`), reset (`0`), dải thumbnail, tải ảnh, đóng bằng `Esc` hoặc click nền. Bộ đếm `activeIndex + 1 / images.length` hiển thị dạng text phẳng `text-xs font-mono font-semibold tabular-nums` (không bọc hộp pill).

---

### 6.24. Rating (`RatingComponent`)

- **Kế thừa & Tương thích**: Dùng `<app-icon name="star">` (outline + các lớp overlay solid/preview cắt theo tỷ lệ `0%`/`50%`/`100%` cho `allowHalf`), tích hợp `ControlValueAccessor` và `FORM_FIELD_CONTEXT`.
- **Tính năng**: Hỗ trợ `max`, `allowHalf`, `allowClear`, `readonly`, `disabled`, `size: 'sm' | 'md' | 'lg'`, `color: 'warning' | 'primary' | 'danger'`, `showHoverHint`, `labels`, `showValue`, và bàn phím (`←`/`→`/`Home`/`End`/`0`/`Backspace`/`Delete`).
- **Phân biệt Hover Preview và Đã chọn (Committed)**:
  - Sao đã chọn (`value`) hiển thị màu đặc 100% (`opacity-100`).
  - Phần hover tăng thêm hiển thị lớp mờ xem trước (`opacity-45`); phần bị giảm khi hover thấp hơn `value` hiển thị vết mờ (`opacity-20`) để vẫn thấy điểm đã chọn trước đó.
  - Khi rê chuột vào đúng mức đã chọn (sau khi rời chuột rồi quay lại) với `allowClear = true`, sao mờ `opacity-45` kèm gợi ý `Bấm để bỏ`. Ngay sau khi click chọn, trạng thái `justCommitted` đưa sao về màu đặc xác nhận tức thì.
  - Ngôi sao đang hover có vòng halo mờ tròn trên trigger tĩnh; chú thích hover tái sử dụng directive `[appTooltip]` (`fixed z-[95]`, `tooltipDelay = 0`, tự cập nhật text trực tiếp khi rê giữa nửa trái/phải sao) và được điều khiển qua `@Input() showHoverHint = false` (**mặc định tắt**, không truyền tham số cũng tắt); phần chữ số/nhãn inline đổi sang in nghiêng mờ nhẹ (không gạch chân nét đứt) để không gây nhảy bố cục hay nhầm lẫn.

---

### 6.25. Tree View (`TreeViewComponent`)

- **Tái sử dụng component có sẵn**: Dùng `<app-custom-checkbox [compact]="true" [indeterminate]="...">` (mở rộng tương thích ngược trên `CustomCheckboxComponent`) và `<app-custom-search-input>` cho ô lọc nhanh, `<app-badge>` cho số lượng/nhãn, `<app-icon>` cho mũi tên mở nhánh.
- **Tính năng**: Hỗ trợ mở/đóng nhánh (`expandAll` / `collapseAll`), tìm kiếm tự mở đường dẫn cha chứa node khớp, chọn đơn (`selectable`) và đồng bộ checkbox cha–con (`indeterminate`) bỏ qua node `disabled`.

---

### 6.26. FAB / Speed Dial (`SpeedDialComponent`)

- **Bề mặt & Chế độ**: Hỗ trợ `position: 'inline' | 'fixed'` (góc phải dưới `bottom-5 right-5 z-[65]`, kèm backdrop mờ tùy chọn `showBackdrop`), 4 hướng bung `up` / `down` / `left` / `right`.
- **Kế thừa Design Tokens**: Nhãn nổi và nút action mặc định dùng `glass-popover border border-slate-200/80 dark:border-slate-800/80`; transition stagger GPU-only (`transform`, `opacity`). Đóng bằng click ngoài hoặc `Esc`.

---

### 6.27. Carousel / Slider Banner (`CarouselComponent`)

- **Hoạt ảnh GPU**: Track `translateX(-index * 100%)` với `transform-gpu transition-[transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`, khung `rounded-[15px] border border-slate-200/80 dark:border-slate-800/80`.
- **Điều khiển**: Nút mũi tên dùng `glass-popover`, dots chỉ báo ở đáy, hỗ trợ vuốt ngang (pointer swipe), phím `←`/`→`, và `autoplay` tự tạm dừng khi rê chuột (`pauseOnHover`). Nhãn `slide.badge` hiển thị dạng eyebrow text (`text-[11px] font-bold uppercase tracking-widest text-white/80`) thay vì pill kính mờ.

---

### 6.28. Quy Chuẩn Sử Dụng Badge & Stat Card (Anti-Slop Pill Policy)

- **Chỉ dùng `<app-badge>` khi có ngữ nghĩa rõ ràng**:
  - Trạng thái thực tế: giao dịch trong bảng (`table-page`), tiến trình upload (`file-upload`), mốc trạng thái dòng thời gian (`timeline`).
  - Chip/tag nhập liệu có thể xóa (`chip-input`).
  - Trang showcase của chính badge, màu sắc hoặc tooltip (`badge-page`, `color-picker-page`, `tooltip-page`).
  - Slot tùy chọn của component dùng chung (`dropdown-menu`, `account-dropdown`, `autocomplete`, `tree-view`, `delete-confirm-modal` với `detail.isBadge`).
- **Không bọc pill / `<app-badge>` cho thông tin phụ thông thường**:
  - Tên mạng (`header`, `web3-demo`, `tx-success-modal`, `modal-page`): dùng chấm trạng thái (`emerald-500` / `rose-500`) + text đậm hoặc text thường.
  - Hệ số phí gas (`tx-speed-selector`), `lastAction` / `lastExecuted`, số lượng icon / toast, giá trị đang chọn trong thanh mono (`autocomplete-page`, `tree-view-page`), nhãn dòng trùng (`pagination-page`): dùng text phẳng hoặc `font-mono`.
  - Nhãn trang trí góc card (`card-page`), eyebrow trên hero slide (`carousel`), danh mục trong `Ctrl+K` (`command-palette`), và dữ liệu demo `PRO` / `Active` / `Web3`: bỏ pill hoặc chuyển thành text phụ yên tĩnh.
- **`StatCardComponent`**: Chỉ số biến động (`changeValue`) hiển thị mũi tên + text màu `tabular-nums` (không nền/viền pill); card dùng `transition-[box-shadow]` (không transition `border-color`).
- **Chế độ bề mặt sạch (Polish Mode)**: Không dùng `backdrop-blur-*` trên card/empty-state, không dùng gradient text trên số liệu ví, không dùng `shadow-primary/*` hay `hover:scale-*` dư thừa trên card/nút.
