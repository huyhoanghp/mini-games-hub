# Changelog

Format dựa trên [Keep a Changelog](https://keepachangelog.com/); version theo [SemVer](https://semver.org/).

## [0.5.1] — 2026-12-13 — Q01.1 Pass-through hoop (targeted fix)

Phạm vi: chỉ bóng xuyên rổ + lưới + depth + timing (chỉ đạo ND §2). Không đổi UI/graphics style/controls/PWA.

### Fixed
- **ISSUE A — Ball freeze:** `finishShot()` cũ chuyển `resetting`, dừng mô phỏng, đợi 760ms rồi teleport bóng về điểm xuất phát. Thay bằng state machine
  `READY → FLYING → SCORED/PASSING → FALLING → SETTLING → READY` — physics chạy liên tục sau khi ghi điểm; bóng tự rơi, nảy sàn, settle bằng fade mềm; scoring chỉ xảy ra đúng một lần (resolver guard).
- **ISSUE B — Net physics:** lưới verlet 2D screen-space (tương tác theo khoảng cách với bóng chiếu) → **verlet 2.5D world-space** 8×5 tầng: row 0 ghim ellipse vành, bán kính thu dần, liên kết dọc/chéo/ngang, gravity + damping, collision đẩy điểm ra khỏi mặt cầu bóng + drag theo vận tốc thực; hồi phục bằng dao động tắt dần.
- **ISSUE C — Depth:** lưới một lớp phủ trên bóng → **2 mesh**: `net-back` (2.2) / `net-front` (2.8) chia theo z so với bóng; thứ tự render: bg → board → rim-back → net-back → **ball** → net-front → rim-front.
- **ISSUE D — Pass-through data:** `ShotResolution` thêm `plane?` (`point/vel/time/offsetRatio/sideX`) nội suy chính xác giao plane vành từ bước 240Hz — hiệu ứng dùng dữ liệu physics thật.

### Added
- SFX `netExit` (bóng thoát đáy lưới) + `crowd` (cheer nhẹ khi ghi điểm).
- Lab **T01–T10** + 2 bất biến plane (`testlab/basketball.pass-through.test.ts`).
- `scripts/pw-capture-pass.cjs` + `scripts/make-filmstrip.cjs` — quay frame sequence cú swish/rim-make làm bằng chứng.

### Changed
- FX giảm cường độ: rim spark 3 hạt, confetti chỉ cho PERFECT (10 hạt), bỏ camera shake khi swish.
- E2E P4-04 chờ 2300ms (nhịp score→settle thực ~1.7s).

## [0.5.0] — 2026-12-13 — Q01 Visual redesign + vertical slice

- 9 assets tự thiết kế (`scripts/generate-assets.mjs`): arena bg dọc/ngang, hoop-back, rim 2 lớp, ball pebble + seams, shadow, particle.
- Net verlet 2D v1, camera 3 mốc, audio WebAudio synth (8 SFX), pause overlay, `__mgh.fps()`, full-width tablet (`:has(.gamepage)`).
- Sửa KI-004 (bóng spawn đè lưới — ppmY tách hệ số dọc), KI-005 (tablet ép cột).

## [0.4.0] — 2026-12-13 — P04 Basketball core
- Physics thuần TS 240Hz + hoop state machine + swipe input + Test Lab v1; E2E CDP real-touch.

## [0.3.1] — 2026-12-13 — P03.1 Update banner
- SW prompt mode + banner "Cập nhật ngay" (SKIP_WAITING → reload).

## [0.3.0] — 2026-12-13 — P03 Shared Game Platform
- GameModule/events bus/session/achievements/progress/`__mgh` bridge.

## [0.2.1] — 2026-12-13 — P02.1
- Chặn pull-to-refresh theo phản hồi ND.

## [0.2.0] — 2026-12-13 — P02 Foundation
- PWA, Dexie v1, backup/export, nav 5 tab, i18n, theme, shop/rewards/achievements UI.

## [0.1.0] — 2026-12-13 — P01
- Khởi tạo dự án, kiến trúc, kế hoạch 10 phase.
