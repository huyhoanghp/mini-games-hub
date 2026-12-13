# VISUAL DIRECTION — Basketball Arcade (Q01)

**Trạng thái:** ACCEPTED nền tảng (Q00 duyệt) — chi tiết hóa cho triển khai.

## 1. Art Direction

**Phong cách:** Premium Stylized 2.5D Arcade — sân bóng trong nhà buổi tối, đèn sân đẩy cảm giác đấu trường, màu bão hòa có kiểm soát, bóng đổ mềm.

**Palette chủ đạo:**
| Vai trò | Màu |
|---|---|
| Nền arena (tường/khán đài) | #0e1630 → #1b2a52 gradient |
| Khán giả (silhouette) | #223258 / #2a3c6e / điểm màu áo ngẫu nhiên tắt |
| LED banner | #37e0c8 + #ff9f43 (dash glow) |
| Sàn gỗ | #c98a4e sáng → #7a4a22 xa (perspective), vân #00000022 |
| Vạch sân | #f4f7ff (90%), viền ngoài #ffffff55 |
| Vùng sơn (paint) | #d96c2e33 phủ trên gỗ |
| Bóng | #ff8c3a → #d95700, highlight #ffffff59, rãnh #33210f |
| Vành rổ | #ff5a1f → #c23a00 (kim loại, highlight trắng mỏng) |
| Bảng | #e8eef8 → #c9d6ea, khung #3b4a63, ô ngắm #ff4444 |
| Lưới | #f4f7ff alpha 0.85, sợi dọc alpha 0.6 |
| FX swish | #fde047 + confetti 5 màu |

## 2. Cấu trúc lớp render (canvas)

1. `arena-bg` — backdrop NẤU SẴN (SVG→PNG, camera tĩnh): tường gradient, khán giả 3 dãy silhouette, LED banner glow, scoreboard (không dùng font hệ thống — vẽ dash), 3 chùm đèn, sàn gỗ phối cảnh + vạch sân + vùng sơn + light pools + vignette. 2 biến thể: portrait 720×1280, landscape 1280×820.
2. `hoop-back` — bảng + bracket + cột + đế (1 ảnh, scale theo projection).
3. Bóng đổ — ellipse gradient, scale/alpha theo độ cao bóng.
4. Bóng — 2 lớp: `ball-base` (shading tĩnh, ánh sáng trái-trên) + `ball-seams` (rãnh XOAY theo spin) + squash/stretch + trail ghosts (quality cao).
5. `rim-front` — vành trước (vẽ ĐÈ lên bóng khi bóng đi vào rổ).
6. **Lưới verlet 8×4** — điểm + ràng buộc, anchor gắn vành (nhận rung), tương tác bóng (đẩy + kéo xuống), vẽ đường lưới.
7. Particle — spark (va vành/bảng), confetti (vào rổ).
8. Camera — idle zoom 1.28 vào bóng (bóng to, dưới màn hình); lúc bay tween zoom-out; rung nhẹ khi va chạm; zoom-punch khi PERFECT.
9. Flash text — PERFECT!/VÀO RỔ!/MISS với scale tween + màu.

## 3. Âm thanh (nền tảng Q01, mở rộng Q04)

WebAudio **synthesis** (không file ngoài → offline 100%, không vấn đề license):
throw (whoosh) · bounce (thump) · rim (kim loại) · board (knock) · net/swish (noise sweep) · perfect (chime 2 nốt) · floor (đục).
Volume = master × sfx (đọc settings sẵn có của P02); AudioContext resume ở pointerdown đầu tiên (autoplay policy).

## 4. Nguyên tắc sắt

- **Physics thuần TS bất biến** — render chỉ ĐỌC simPos/simVel; lab + 58 unit phải PASS không đổi.
- Asset **tự thiết kế, sinh bởi `scripts/generate-assets.mjs` (sharp + SVG)**, lưu `public/game/`, không CDN. Nguồn gốc: `docs/ASSETS.md`.
- Chất lượng hiệu ứng có profile (high/low) — thiết bị yếu tắt trail/particle/giảm net iteration.

## 5. Định nghĩa "hết cảm giác prototype" (Q01 nghiệm thu)

Nhìn màn hình gameplay phải thấy đủ: môi trường sân đấu có chiều sâu · sàn gỗ vân + vạch chuyên nghiệp · bảng kính viền + ô ngắm · vành kim loại 2 lớp · lưới hình học thật · bóng da cam rãnh + shading + xoay + bóng đổ · đèn + light pool · phản ứng lưới/camera/FX khi ghi điểm · âm thanh tương ứng.
