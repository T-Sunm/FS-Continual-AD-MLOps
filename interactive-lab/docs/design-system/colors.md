# Màu của Interactive Lab · A + D

Nguồn giá trị là [tokens.css](../../frontend/src/styles/tokens.css). Dùng tên theo vai trò trong component. Dải green và pink ở cuối bảng dành cho người bảo trì theme.

| Token | HEX | Tham chiếu |
|---|---|---|
| `--lab-canvas` | `#F7F9F8` | — |
| `--lab-surface` | `#FFFFFF` | — |
| `--lab-surface-lab` | `#FCFAF6` | — |
| `--lab-surface-panel` | `#FAFCFB` | — |
| `--lab-surface-subtle` | `#F1F5F3` | — |
| `--lab-divider` | `#E1E8E4` | — |
| `--lab-border` | `#CDD9D2` | — |
| `--lab-border-control` | `#788B81` | — |
| `--lab-text` | `#192C23` | — |
| `--lab-text-secondary` | `#47574F` | — |
| `--lab-text-muted` | `#59695F` | — |
| `--lab-action-primary` | `#146B49` | `--lab-green-700` |
| `--lab-action-hover` | `#10543A` | `--lab-green-800` |
| `--lab-action-pressed` | `#103F2E` | `--lab-green-900` |
| `--lab-on-action` | `#FFFFFF` | `--lab-surface` |
| `--lab-link` | `#146B49` | `--lab-green-700` |
| `--lab-focus` | `#146B49` | `--lab-green-700` |
| `--lab-focus-gap` | `#FFFFFF` | `--lab-surface` |
| `--lab-active` | `#146B49` | `--lab-green-700` |
| `--lab-active-bg` | `#E6F5EC` | `--lab-green-100` |
| `--lab-resource-selected` | `#AF2363` | `--lab-pink-700` |
| `--lab-resource-selected-bg` | `#FCE8F1` | `--lab-pink-100` |
| `--lab-attachment` | `#AF2363` | `--lab-pink-700` |
| `--lab-unread` | `#C42D73` | `--lab-pink-600` |
| `--lab-submitted` | `#315F83` | — |
| `--lab-submitted-bg` | `#EEF5FC` | — |
| `--lab-success` | `#16743B` | — |
| `--lab-success-bg` | `#ECFDF3` | — |
| `--lab-warning` | `#A65308` | — |
| `--lab-warning-bg` | `#FFF7E5` | — |
| `--lab-danger` | `#B42318` | — |
| `--lab-danger-bg` | `#FEF3F2` | — |
| `--lab-pin` | `#915000` | — |
| `--lab-disabled` | `#47574F` | — |
| `--lab-disabled-bg` | `#DCE3DF` | — |
| `--lab-illustration-green` | `#20A365` | `--lab-green-500` |
| `--lab-illustration-pink` | `#D94C8C` | `--lab-pink-500` |
| `--lab-green-50` | `#F2FAF5` | — |
| `--lab-green-100` | `#E6F5EC` | — |
| `--lab-green-200` | `#C8EBD6` | — |
| `--lab-green-300` | `#96D8B2` | — |
| `--lab-green-400` | `#53BD83` | — |
| `--lab-green-500` | `#20A365` | — |
| `--lab-green-600` | `#128653` | — |
| `--lab-green-700` | `#146B49` | — |
| `--lab-green-800` | `#10543A` | — |
| `--lab-green-900` | `#103F2E` | — |
| `--lab-green-950` | `#0B2B20` | — |
| `--lab-pink-50` | `#FFF5F9` | — |
| `--lab-pink-100` | `#FCE8F1` | — |
| `--lab-pink-200` | `#F9D2E4` | — |
| `--lab-pink-300` | `#F4A8CB` | — |
| `--lab-pink-400` | `#E977AA` | — |
| `--lab-pink-500` | `#D94C8C` | — |
| `--lab-pink-600` | `#C42D73` | — |
| `--lab-pink-700` | `#AF2363` | — |
| `--lab-pink-800` | `#8F1D50` | — |
| `--lab-pink-900` | `#711D43` | — |

## Tương phản

Tính theo [độ chói tương đối sRGB](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance) với màu đặc. Tỷ lệ bằng (L sáng + 0,05) / (L tối + 0,05). So sánh trước khi làm tròn. Mục tiêu 4,5 cho chữ thường và 3 cho viền điều khiển, vòng focus, chấm báo. Cả 86 cặp sau đều đạt mục tiêu tương ứng. Đây là kết quả cho token, cần kiểm tra lại khi ghép giao diện có opacity, ảnh hoặc nền thay đổi.

| Chữ hoặc chỉ báo | Nền | Tỷ lệ trên 1 | Tối thiểu |
|---|---|---:|---:|
| `--lab-text` | `--lab-surface` | 14.73 | 4.5 |
| `--lab-text` | `--lab-canvas` | 13.93 | 4.5 |
| `--lab-text` | `--lab-surface-panel` | 14.29 | 4.5 |
| `--lab-text` | `--lab-surface-lab` | 14.13 | 4.5 |
| `--lab-text` | `--lab-surface-subtle` | 13.39 | 4.5 |
| `--lab-text-secondary` | `--lab-surface` | 7.65 | 4.5 |
| `--lab-text-secondary` | `--lab-canvas` | 7.24 | 4.5 |
| `--lab-text-secondary` | `--lab-surface-panel` | 7.43 | 4.5 |
| `--lab-text-secondary` | `--lab-surface-lab` | 7.34 | 4.5 |
| `--lab-text-secondary` | `--lab-surface-subtle` | 6.96 | 4.5 |
| `--lab-text-muted` | `--lab-surface` | 5.82 | 4.5 |
| `--lab-text-muted` | `--lab-canvas` | 5.50 | 4.5 |
| `--lab-text-muted` | `--lab-surface-panel` | 5.64 | 4.5 |
| `--lab-text-muted` | `--lab-surface-lab` | 5.58 | 4.5 |
| `--lab-text-muted` | `--lab-surface-subtle` | 5.29 | 4.5 |
| `--lab-link` | `--lab-surface` | 6.50 | 4.5 |
| `--lab-link` | `--lab-canvas` | 6.15 | 4.5 |
| `--lab-link` | `--lab-surface-panel` | 6.31 | 4.5 |
| `--lab-link` | `--lab-surface-lab` | 6.24 | 4.5 |
| `--lab-link` | `--lab-surface-subtle` | 5.91 | 4.5 |
| `--lab-active` | `--lab-surface` | 6.50 | 4.5 |
| `--lab-active` | `--lab-canvas` | 6.15 | 4.5 |
| `--lab-active` | `--lab-surface-panel` | 6.31 | 4.5 |
| `--lab-active` | `--lab-surface-lab` | 6.24 | 4.5 |
| `--lab-active` | `--lab-surface-subtle` | 5.91 | 4.5 |
| `--lab-resource-selected` | `--lab-surface` | 6.47 | 4.5 |
| `--lab-resource-selected` | `--lab-canvas` | 6.12 | 4.5 |
| `--lab-resource-selected` | `--lab-surface-panel` | 6.28 | 4.5 |
| `--lab-resource-selected` | `--lab-surface-lab` | 6.21 | 4.5 |
| `--lab-resource-selected` | `--lab-surface-subtle` | 5.89 | 4.5 |
| `--lab-attachment` | `--lab-surface` | 6.47 | 4.5 |
| `--lab-attachment` | `--lab-canvas` | 6.12 | 4.5 |
| `--lab-attachment` | `--lab-surface-panel` | 6.28 | 4.5 |
| `--lab-attachment` | `--lab-surface-lab` | 6.21 | 4.5 |
| `--lab-attachment` | `--lab-surface-subtle` | 5.89 | 4.5 |
| `--lab-submitted` | `--lab-surface` | 6.78 | 4.5 |
| `--lab-submitted` | `--lab-canvas` | 6.42 | 4.5 |
| `--lab-submitted` | `--lab-surface-panel` | 6.58 | 4.5 |
| `--lab-submitted` | `--lab-surface-lab` | 6.51 | 4.5 |
| `--lab-submitted` | `--lab-surface-subtle` | 6.17 | 4.5 |
| `--lab-success` | `--lab-surface` | 5.84 | 4.5 |
| `--lab-success` | `--lab-canvas` | 5.52 | 4.5 |
| `--lab-success` | `--lab-surface-panel` | 5.67 | 4.5 |
| `--lab-success` | `--lab-surface-lab` | 5.60 | 4.5 |
| `--lab-success` | `--lab-surface-subtle` | 5.31 | 4.5 |
| `--lab-warning` | `--lab-surface` | 5.44 | 4.5 |
| `--lab-warning` | `--lab-canvas` | 5.14 | 4.5 |
| `--lab-warning` | `--lab-surface-panel` | 5.28 | 4.5 |
| `--lab-warning` | `--lab-surface-lab` | 5.22 | 4.5 |
| `--lab-warning` | `--lab-surface-subtle` | 4.94 | 4.5 |
| `--lab-danger` | `--lab-surface` | 6.57 | 4.5 |
| `--lab-danger` | `--lab-canvas` | 6.22 | 4.5 |
| `--lab-danger` | `--lab-surface-panel` | 6.38 | 4.5 |
| `--lab-danger` | `--lab-surface-lab` | 6.31 | 4.5 |
| `--lab-danger` | `--lab-surface-subtle` | 5.98 | 4.5 |
| `--lab-pin` | `--lab-surface` | 6.27 | 4.5 |
| `--lab-pin` | `--lab-canvas` | 5.93 | 4.5 |
| `--lab-pin` | `--lab-surface-panel` | 6.08 | 4.5 |
| `--lab-pin` | `--lab-surface-lab` | 6.01 | 4.5 |
| `--lab-pin` | `--lab-surface-subtle` | 5.70 | 4.5 |
| `--lab-focus` | `--lab-surface` | 6.50 | 3 |
| `--lab-focus` | `--lab-canvas` | 6.15 | 3 |
| `--lab-focus` | `--lab-surface-panel` | 6.31 | 3 |
| `--lab-focus` | `--lab-surface-lab` | 6.24 | 3 |
| `--lab-focus` | `--lab-surface-subtle` | 5.91 | 3 |
| `--lab-border-control` | `--lab-surface` | 3.62 | 3 |
| `--lab-border-control` | `--lab-canvas` | 3.42 | 3 |
| `--lab-border-control` | `--lab-surface-panel` | 3.51 | 3 |
| `--lab-border-control` | `--lab-surface-lab` | 3.47 | 3 |
| `--lab-border-control` | `--lab-surface-subtle` | 3.29 | 3 |
| `--lab-active` | `--lab-active-bg` | 5.77 | 4.5 |
| `--lab-resource-selected` | `--lab-resource-selected-bg` | 5.53 | 4.5 |
| `--lab-submitted` | `--lab-submitted-bg` | 6.17 | 4.5 |
| `--lab-success` | `--lab-success-bg` | 5.54 | 4.5 |
| `--lab-warning` | `--lab-warning-bg` | 5.10 | 4.5 |
| `--lab-danger` | `--lab-danger-bg` | 6.05 | 4.5 |
| `--lab-disabled` | `--lab-disabled-bg` | 5.87 | 4.5 |
| `--lab-on-action` | `--lab-action-primary` | 6.50 | 4.5 |
| `--lab-on-action` | `--lab-action-hover` | 8.93 | 4.5 |
| `--lab-on-action` | `--lab-action-pressed` | 11.85 | 4.5 |
| `--lab-unread` | `--lab-surface-panel` | 5.13 | 3 |
| `--lab-attachment` | `--lab-resource-selected-bg` | 5.53 | 4.5 |
| `--lab-text` | `--lab-active-bg` | 13.07 | 4.5 |
| `--lab-text` | `--lab-resource-selected-bg` | 12.59 | 4.5 |
| `--lab-link` | `--lab-submitted-bg` | 5.92 | 4.5 |
| `--lab-focus` | `--lab-focus-gap` | 6.50 | 3 |

Dùng `divider` và `border` cho đường trang trí. Dùng `border-control` cho ranh giới cần nhận biết trên nền trung tính. Đặt vòng `focus` 2px ngoài khoảng trắng `focus-gap` 2px để nhìn rõ cả trên nút xanh. Giữ nguyên độ đậm của cặp disabled. Hai màu illustration dành cho vật thể, tránh đặt chữ trắng trực tiếp lên chúng.
