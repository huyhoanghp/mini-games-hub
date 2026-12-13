# QUALITY AUDIT — MINI GAMES HUB / BASKETBALL ARCADE

**Q00 — Quality Audit** · Ngày: 2026-12-13
**Commit đang deploy:** `ca42531` (v0.4.0) · Deploy #5 run 49093505626 ✓
**Production:** https://huyhoanghp.github.io/mini-games-hub/
**Điểm khôi phục:** tag `v0.4.0-q00-baseline` (đã push origin)
**Phương pháp:** chụp 15 ảnh màn hình production bằng Chromium thật (CDP real-touch cho gameplay) ở 4 lớp thiết bị (phone 390×844, tablet dọc 820×1180, tablet ngang 1180×820, desktop 1280×800) + khảo sát source + đối chiếu Master Prompt + chạy lại baseline test.

---

## 1. BASELINE KỸ THUẬC — ĐÃ XÁC MINH LẠI (GIỮ NGUYÊN)

| Hạng mục | Trạng thái baseline |
|---|---|
| Unit + Lab test | **58/58 PASS** (chạy lại trong phiên audit) |
| E2E (P02 15 + P03 14 + P04 6) | **35/35 PASS trên LIVE** |
| PWA cài được + banner cập nhật phiên bản | hoạt động (ND đã xác nhận) |
| Dexie v1 + migration + backup SHA-256 | hoạt động |
| Platform: wallet/achievements/progress/session/event bus | hoạt động, đã nghiệm thu |
| Physics thuần TS 240Hz + hoop state machine | hoạt động, lab kiểm chứng (band [7.65–7.85] + bank [8.1–8.4]) |
| Test Lab + 3 suite E2E | hoạt động |

→ **Không module nào ở trên bị xóa/viết lại.** Nâng cấp diễn ra ở lớp rendering/input/modes; kết quả vật lý phải bất biến (bất biến lab giữ nguyên).

## 2. BẰNG CHỨNG HÌNH ẢNH (PRODUCTION, TRƯỚC NÂNG CẤP)

Thư mục `docs/audit-screenshots/` — 15 ảnh JPEG:

| Ảnh | Nội dung |
|---|---|
| phone-01…11 | Home, Games, Basketball hub, gameplay (idle/aim/flight/after), Shop, Rewards, Achievements, Settings |
| tablet-portrait/landscape-gameplay | tablet 2 chiều |
| desktop-01/02 | desktop |

## 3. ĐÁNH GIÁ TRUNG THỰC THEO 5 TIÊU CHUẨN NGHIÊM NGẶT CỦA ND

### S1. Đồ họa placeholder → **FAIL**
Bằng chứng phone-04/06, tablet-landscape:
- Bóng = **hình tròn cam đơn sắc** (0 texture, 0 rãnh, 0 shading, không thấy xoay).
- Sân = **2 hình chữ nhật xanh phẳng + 3 đường kẻ**; chiếm ~25% dưới màn hình, **~60% phía trên là nền trống tối màu**.
- Bảng rổ = hình chữ nhật xám phẳng; vành = ellipse kẻ line; **lưới = 5 đường thẳng trắng, không deformation**.
- **Bug cấu hình nghiêm trọng: bóng spawn ĐÈ LÊN LƯỚI RỔ** (thấy rõ ở tablet-landscape: quả cam kẹt trong lưới khi idle) — vi phạm Master Prompt §7.1 "Bóng nằm ở phía dưới màn hình".
- Không có: ánh sáng sân, bóng đổ, parallax, khán giả, môi trường, trail, particle.

### S2. Điều khiển thiếu tự nhiên → **FAIL**
- Chạm **bất kỳ đâu trên canvas** đều bắt đầu cú ném — Master Prompt §7.2 yêu cầu *"Không nhận lệnh ném khi chạm ngoài vùng bóng"*.
- **Góc ném cố định 58°** — thành phần hướng của vuốt bị bỏ qua; vuốt chéo/lệch vẫn bay thẳng giữa → mất ý nghĩa "hướng vuốt quyết định hướng bóng" (Master Prompt §3).
- Không có: cầm bóng (drag follow), power feedback, hit-test vùng bóng.

### S3. Thiếu âm thanh & hiệu ứng → **FAIL**
- **0 file âm thanh, 0 audio engine**; phản hồi = 1 dòng chữ text fade (SWISH!/Trượt!) — đúng cảnh ND cấm.
- FX chỉ có preview dots; không trail, không rung camera, không particle, không net animation.

### S4. Chỉ có một sân tập → **FAIL**
- Endless-lite (không miss-limit, không tăng khó, không kết thúc); Campaign/Time Attack khóa "Mở ở P06"; **0/20 màn; 0 result screen; shop chỉ xem (không mua/trang bị); reward chưa nối vào gameplay**.
- Scoring hardcoded 2/3 — không theo config Master Prompt §7.6 (10/xa+5/swish+5/combo).

### S5. Bằng chứng → **ĐANG BỔ SUNG**
- Audit này bắt đầu bằng chứng ảnh production; các phase sau bắt buộc kèm ảnh trước/sau + đo FPS + test report.

### Lỗi phát hiện thêm
- **Tablet ngang:** canvas giữ cột 9/13 cố định giữa màn hình — 2 bên trống trắng lớn (Master Prompt: tablet phải khai thác diện tích, không phóng to máy móc).
- Emoji 🪙 render thành ô vuông (□) trên một số nền — cần thay bằng asset/icon.

## 4. ĐỐI CHIẾU MASTER PROMPT — MA TRẬN ĐỦNG/THIẾU

| Mục Master Prompt | Yêu cầu | Trạng thái |
|---|---|---|
| §3 Hình ảnh 2.5D (chiều sâu, phối cảnh, ánh sáng, bóng đổ) | Bắt buộc | **THIẾU** |
| §7.1 Bố cục (rổ xa, bóng DƯỚI màn hình, preview, HUD, pause) | Bắt buộc | **SAI cấu hình** (bóng đè lưới, không pause) |
| §7.2 Touch (chạm VÙNG BÓNG, hướng vuốt = hướng bóng, giới hạn lực, chống double/pointerspam) | Bắt buộc | **THIẾU phần lớn** |
| §7.3 Physics (parabol, projection, xoay, va chạm, fixed timestep) | Bắt buộc | **ĐẠT lõi** (thiếu xoay render) |
| §7.4 Hoop Detection (made/swish/rim/board/miss, 1 kết quả) | Bắt buộc | **ĐẠT** |
| §7.5 Ba chế độ thật | Bắt buộc | **THIẾU** |
| §7.6 Scoring config (10/xa+5/swish+5/combo) | Bắt buộc | **THIẾU** (hardcoded) |
| §7.7 Level system 20+ data-driven | Bắt buộc | **THIẾU** |
| §7.8 8 skins + shop mua/trang bị | Bắt buộc | Catalog có, **chưa hoạt động** |
| §7.9 VFX 11 mục | Bắt buộc | **THIẾU** |
| §7.10 Audio 10 mục + volume + autoplay policy | Bắt buộc | **THIẾU hoàn toàn** |
| §8 UI Premium Arcade + result screen | Bắt buộc | **THIẾU** |

**Kết luận:** nền kỹ thuật (physics/hoop/platform/PWA) đạt; **lớp sản phẩm (hình ảnh — cảm giác — nội dung) mới là thứ bị thiếu**, chiếm phần lớn khoảng cách với kỳ vọng.

## 5. NGUYÊN NHÂN GỐC

1. **Thứ tự phase đặt graphics/audio ở P07 sau mechanics** — cơ chế shipped mà thiếu lớp sản phẩm; ND trải nghiệm bản "mechanics-only".
2. **Không có asset pipeline từ đầu** → code-drawn primitives trở thành diện mạo mặc định.
3. **Tiêu chí nghiệm thu kỹ thuật** (test pass + deploy live) không bao gồm tiêu chí trải nghiệm (nhìn — cảm — nghe).
4. **Góc ném cố định** là đòn hiệu chuẩn nhanh của P04, vô tình phá ngữ nghĩa điều khiển.
5. Responsive = căn giữa layout phone, không thiết kế riêng tablet.

## 6. QUYẾT ĐỊNH GIỮ / SỬA / BỔ SUNG

| Hành động | Module |
|---|---|
| **GIỮ NGUYÊN** | db/* (schema/migration/backup), platform/* (wallet, achievements, session, progress, events, init, debugBridge), i18n, styles tokens, PWA + update banner, router/shell, physics/{integrator,hoop,simulation,collisions core}, Test Lab + 3 suite E2E, deploy pipeline |
| **SỬA** | GameplayScene (render hoàn toàn mới + composition/camera), launch mapping (direction-aware v2), SwipeInput (hit-test bóng + drag), projection (khung hình adaptive), GameplayPage/HUD (arcade compact + pause), BasketballPages (mode thật), ShopPage (mua/trang bị), scoring (config module), CSS responsive tablet |
| **BỔ SUNG** | `scripts/generate-assets.mjs` (sharp: SVG authoring → sprite/texture PNG in-repo), `games/basketball/render/*` (net verlet, particles, camera FX, shadow, background layers), `games/basketball/audio/*` (WebAudio synth engine — không file ngoài, không CDN, autoplay policy), `games/basketball/modes/*` (campaign 20 màn data + timeAttack + endless rules), `games/basketball/scoring/config.ts`, result screen, quality settings (FX cao/thấp), FPS meter qua `__mgh`, `docs/ASSETS.md` (nguồn gốc/license asset tự thiết kế) |

## 7. KIẾN TRÚC NÂNG CẤP ĐỀ XUẤT (tóm tắt)

```
React HUD (compact, pointer-events none)     Phaser 4 Scene (render mới)
├─ Score/Timer/Combo/Pause                   ├─ BG parallax: arena + khán giả + đèn
├─ Power feedback khi vuốt                    ├─ Sàn gỗ texture + phối cảnh + vạch sân
└─ Result overlay (stats/sao/xu)              ├─ Bóng: sprite sheet 24 frame xoay (sharp/SVG)
                                              ├─ Bóng đổ ellipse động theo độ cao
Physics thuần TS (GIỮ — bất biến)             ├─ Vành 2 lớp + rung; lưới verlet 8×4
└─ modes gọi endGameSession → Wallet          ├─ Particle: confetti/spark; camera micro-shake
Audio: WebAudio synth (10 SFX + BGM loop)     └─ Quality profile high/low
Input: chạm-bóng → kéo (ball follow) → thả
└─ computeLaunch v2: hướng theo vuốt, lực theo dài+tốc độ, góc clamp 35–70°
Modes engine data-driven: campaign 20 màn / timeAttack 60s / endless 3-miss
```

**Nguyên tắc sắt:** mọi thay đổi render KHÔNG đụng kết quả physics — lab bất biến + 58 unit phải PASS không đổi sau Q01.

## 8. KẾ HOẠCH Q01–Q06 (tiêu chí nghiệm thu + bằng chứng bắt buộc)

| Phase | Nội dung | Tiêu chí nghiệm thu | Bằng chứng |
|---|---|---|---|
| **Q01 Visual redesign + vertical slice** — **TESTED, deploy #6 v0.5.0** | Art direction doc + asset pipeline (9 assets tự thiết kế) + sân/bóng/rổ/lưới hoàn chỉnh + ném có animation + FX/âm cú thành công | Nhìn vào KHÔNG còn cảm giác prototype ✓ (ảnh after-q01); bóng vân pebble + seams xoay ✓; lưới verlet 8×5 biến dạng khi bóng xuyên ✓; physics test 58/58 KHÔNG ĐỔI ✓; FPS 60 local + live ✓ | docs/VISUAL_DIRECTION.md + docs/ASSETS.md + `audit-screenshots/after-q01*` (30 ảnh) + E2E P4-07 fps=60 + lab PASS |
| **Q02 Game feel & input** | Hit-test bóng, drag-follow, computeLaunch v2 direction-aware, preview realtime + chỉ báo, hiệu chuẩn | Chạm ngoài bóng = không ném (E2E); hướng vuốt quyết định hướng rơi (lab sweep báo cáo); vuốt tương tự → kết quả tương tự (sai số có bound); preview khớp thực tế | Lab report ma trận góc/lực + E2E + ảnh |
| **Q03 Gameplay completion** | Campaign 20 màn data-driven (1–3 sao, mở khóa, thưởng), Time Attack 60s + combo + kỷ lục, Endless 3-miss + tăng khó + thống kê, result screen, nối endGameSession → Wallet | 3 chế độ luật thật khác nhau (unit); E2E đủ 3 mode + result + xu vào Wallet thật; 20 màn config + test mở khóa | Unit + E2E report + ảnh result/level select |
| **Q04 Audio, FX & cosmetics** | Bổ sung BGM + 10+ SFX hoàn thiện + volume/mute UI (synth engine đã có từ Q01), particle/trail/shake/level-complete, 8 skins + shop mua/trang bị + preview xoay | Mỗi sự kiện có âm+hình đồng bộ (bảng mapping test); mua bằng xu thật (Wallet trừ); trang bị đổi bóng trong game | E2E shop + audio event test + ảnh |
| **Q05 Final QA** | Regression toàn bộ, FPS theo 5 cấu hình, offline gameplay, memory check, visual regression | Không regression; FPS ≥ 55 profile mobile; offline chơi được end-to-end; không leak | Báo cáo đo + suite PASS + ảnh |
| **Q06 Release** | Version bump, README/chat/docs đồng bộ, build, deploy, verify production | README = chat log = production (cùng version/commit); live E2E PASS; evidence pack | Deploy log + ảnh production sau |

**Ước lượng:** Q01 nặng nhất (asset + render). Mỗi phase dừng chờ ND duyệt trước khi sang phase kế.

## 9. RỦI RO & ĐỐI SÁCH

| # | Rủi ro | Đối sách |
|---|---|---|
| R-Q1 | Asset tự sinh (SVG→sharp) chưa đạt "premium" | Vertical slice duyệt trước khi nhân rộng; có thể thay bằng asset AI/tự vẽ do ND cung cấp |
| R-Q2 | Render mới phá physics | Render chỉ ĐỌC state; lab+unit chạy lại mỗi commit |
| R-Q3 | WebAudio synth nghe "tay khô" | Prioritize SFX ngắn (dễ synth tốt); BGM loop tối giản; ND nghe thử ở Q04 |
| R-Q4 | computeLaunch v2 lệch calibration | Lab quét lại toàn bộ + chọn band mới + cập nhật canonical E2E |
| R-Q5 | Tablet landscape phức tạp | Layout 2 mode: portrait / landscape riêng, camera FOV thích ứng |

## 10. TRẠNG THÁI

**Cập nhật 2026-12-13:** Q00 ACCEPTED (ND duyệt LOG #010) → **Q01 đã triển khai, deploy #6 v0.5.0 (commit `67d05e6`) — TESTED, chờ ND nghiệm thu** (xem ảnh `audit-screenshots/after-q01-live/`, E2E live 37/37, FPS 60). KI-004 (bóng đè lưới) + KI-005 (tablet ép cột) đã FIX trong Q01. Tiếp theo: Q02 khi ND duyệt.
