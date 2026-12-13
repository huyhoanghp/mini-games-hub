# Game Assets

Toàn bộ đồ họa trong `public/game/` là **tác phẩm tự thiết kế** bằng pipeline
`scripts/generate-assets.mjs` (SVG authored + rasterize bằng `sharp`) — không
dùng ảnh chụp, ảnh có bản quyền hay tài nguyên từ bên thứ ba.

## Danh sách

| Tệp | Kích thước | Mô tả |
| --- | --- | --- |
| `arena-bg-portrait.jpeg` | 720×1280 | Sân trong nhà: khán giả, LED, bảng tỷ số, sàn gỗ phối cảnh |
| `arena-bg-landscape.jpeg` | 1280×820 | Như trên, bố cục ngang |
| `hoop-back.png` | 460×350 | Bảng + giá đỡ (trục pole vẽ động trong scene) |
| `rim-front.png` / `rim-back.png` | 340×190 | Vành trước/sau để bóng chèn giữa 2 lớp |
| `ball-base.png` | 256×256 | Bóng cam vân pebble |
| `ball-seams.png` | 256×256 | Lớp đường may (xoay độc lập) |
| `shadow.png` | 128×64 | Bóng đổ mềm |
| `particle-soft.png` | 32×32 | Hạt mềm cho confetti/spark |

## Nguyên tắc

- Asset là render-layer, **không bao giờ thay đổi hình học physics** (vành/bảng
  lấy tọa độ từ `PhysicsConfig` qua `projection.ts`).
- Muốn đổi phong cách: sửa SVG trong `generate-assets.mjs` rồi chạy
  `node scripts/generate-assets.mjs`.
