# MINI GAMES HUB — PROJECT INTERACTION & DEVELOPMENT LOG

## 1. Thông tin dự án

| Hạng mục | Giá trị |
|---|---|
| Tên dự án | Mini Games Hub (+ Game 01 — Basketball Arcade) |
| Mục tiêu | PWA mini games mobile-first: Hub kiến trúc mở rộng cho 7 games + hoàn thiện Basketball (vật lý thật, 3 chế độ, 20+ màn, skins, rewards dùng chung) |
| Đặc tả gốc | `Mini_games_Prompt.md` (Master Prompt, 683 dòng) |
| Phiên bản | 0.1.0 (chưa scaffold) |
| Trạng thái tổng thể | PHASE 0 — KHẢO SÁT & KẾ HOẠCH (chờ ND duyệt) |
| Ngày bắt đầu | 2026-12-13 |
| Ngày cập nhật gần nhất | 2026-12-13 |
| Agent phụ trách | CoDev Code (GLM) — MỘT agent chính, không chia subagent |
| GitHub Repository | Đề xuất: `mini-games-hub` (public) — chờ ND xác nhận khi duyệt kế hoạch |
| GitHub Pages URL | Đề xuất: https://huyhoanghp.github.io/mini-games-hub/ |
| Trạng thái triển khai | NOT STARTED |

## 2. Tổng quan tiến độ

| Phase | Hạng mục | Trạng thái | Kết quả |
|---|---|---|---|
| P01 | Project Audit & Architecture | ACCEPTED (LOG #002) | Kế hoạch 10 phase + kiến trúc được duyệt |
| P02 | App Foundation & PWA | ACCEPTED (LOG #004 fix + nghiệm thu) | Deploy #1–#2 live; unit 14/14 + E2E 15/15 |
| P02.1 | Fix pull-to-refresh (phản hồi ND) | ACCEPTED (LOG #004) | overscroll-behavior none — E2E 15/15 |
| P03 | Shared Game Platform | ACCEPTED (LOG #007) | Deploy #3–#4 live; unit 31/31 + E2E 14/14 |
| P03.1 | Thông báo cập nhật phiên bản mới (phản hồi ND) | ACCEPTED (LOG #007) | Deploy #4 live; banner Cập nhật ngay hoạt động |
| P04 | Basketball core (physics + hoop + Test Lab) | ACCEPTED như nền kỹ thuật; nâng cấp theo track Q (LOG #009) | Deploy #5 live; unit 58/58 + E2E 6/6 |
| Q00 | Quality audit + kế hoạch Q01–Q06 | REVIEW REQUIRED (LOG #009 — chờ ND duyệt) | docs/QUALITY_AUDIT.md + 15 ảnh production |
| Q01 | Visual redesign + vertical slice (arena render, net verlet, audio, pause, FPS) | TESTED — deploy #6 live v0.5.0 (LOG #010) | Unit 58/58 + E2E live 37/37 + 30 ảnh before/after |
| Q01.1 | Pass-through hoop fix (targeted — LOG #011) | TESTED — deploy #7 live v0.5.1 | Unit 70/70 + E2E live 37/37 + filmstrip swish/rim-make + TEST_REPORT.md |
| P03 | Shared Game Platform | NOT STARTED | — |
| P04 | Basketball Core Gameplay (+ Gameplay Test Lab) | NOT STARTED | — |
| P05 | Physics & Scoring (hardening + lab mở rộng) | NOT STARTED | — |
| P06 | Game Modes & Levels | NOT STARTED | — |
| P07 | Graphics & Audio | NOT STARTED | — |
| P08 | Skins & Rewards | NOT STARTED | — |
| P09 | QA & Performance | NOT STARTED | — |
| P10 | Finalization & Handover | NOT STARTED | — |

Trạng thái dùng chuẩn: NOT STARTED / IN PROGRESS / REVIEW REQUIRED / BLOCKED / TESTING / PASSED / FAILED / COMPLETED / ACCEPTED.
Mức độ tính năng: CODED → RUNNING → TESTED → ACCEPTED (không báo hoàn thành thiếu bằng chứng).

## 3. Quyết định & yêu cầu của ND đã chốt (từ Master Prompt + chỉ đạo 2026-12-13)

| # | Quyết định | Nguồn |
|---|---|---|
| D-01 | PWA, ưu tiên điện thoại, hỗ trợ tablet; offline sau lần tải đầu; cài được lên màn hình chính | Prompt §2–3 |
| D-02 | Hình ảnh 2.5D: chiều sâu, phối cảnh, ánh sáng/bóng đổ, mượt, tối ưu hiệu năng | Prompt §3 |
| D-03 | Điều khiển: chạm-giữ bóng → vuốt → thả; hướng + độ dài + tốc độ vuốt quyết định lực; đường bay dự kiến cập nhật realtime | Prompt §3 |
| D-04 | 3 chế độ chơi THẬT (Campaign / Time Attack / Endless) — khác luật, không khác tên | Prompt §3, §7.5 |
| D-05 | Độ khó cấu hình được: khoảng cách, vị trí rổ, kích thước mục tiêu, rổ chuyển động, gió, số lần ném, thời gian… | Prompt §3 |
| D-06 | Kiến trúc dùng chung 7 games: Profile, Wallet, Achievement, Level, Progress, Settings, Inventory, Save | Prompt §3, §6 |
| D-07 | Stack: React + TypeScript + Vite + **Phaser 4.3.0 (API Phaser 4)** + vite-plugin-pwa + Workbox + IndexedDB | Prompt §5 |
| D-08 | React làm shell/nav/quản trị; Phaser làm rendering/gameplay/physics/input/audio; giao tiếp có kiểu dữ liệu; KHÔNG tranh quyền điều khiển vùng game | Prompt §5 |
| D-09 | Physics: hệ X-Y-Z, parabol, va chạm bảng/vành/sân, nảy, dừng, fixed timestep; **tách module độc lập** | Prompt §7.3 |
| D-10 | Hoop Detection: chỉ điểm khi bóng đi qua vùng rổ TỪ TRÊN XUỐNG; phân biệt Made/Swish/Rim/Backboard/Miss; 1 cú ném 1 kết quả | Prompt §7.4 |
| D-11 | Campaign ≥ 20 màn, dữ liệu cấu hình riêng, 1–3 sao, mở khóa; scoring tập trung cấu hình được; không phân bổ điểm 2 lần | Prompt §7.5–7.6 |
| D-12 | Ball Skins ≥ 8 mẫu; chỉ đổi hình thức, không đổi hitbox/vật lý; ≥ 1 skin miễn phí | Prompt §7.8 |
| D-13 | PWA đầy đủ + không phụ thuộc CDN để khởi chạy game | Prompt §9 |
| D-14 | Không tạo gameplay giả cho game 02–07; chỉ hỗ trợ kiến trúc | Prompt §2, §6 |
| D-15 | Tài liệu bàn giao: 8 file docs + `chat_mini_games.md` (file này) | Prompt §13 |
| D-16 | Tránh 4 lỗi AI coding hay gặp: (1) vật lý + hoop detection phải nghiệm thu ĐỘC LẬP, không animation giả; (2) cảm ứng là tiêu chí chính từ đầu; (3) tính liên kết giữa các hệ (điểm/achievement/shop dùng chung thật); (4) vòng thử gameplay thực tế — nhiều lực/góc vuốt, vành, qua rổ | ND 2026-12-13 |
| D-17 | **Gameplay Test Lab**: cơ chế mô phỏng cú vuốt (nhiều góc/dài/tốc độ), quan sát quỹ đạo + va chạm + kết quả ghi điểm → agent tự hiệu chỉnh cơ chế ném, không đánh giá bằng mắt | ND 2026-12-13 |
| D-18 | Thứ tự ưu tiên: ① Gameplay bóng rổ thực sự hấp dẫn ② Hub + hệ thống dùng chung ③ PWA + hiệu năng ④ Tích hợp 6 game sau | ND 2026-12-13 |
| D-19 | Triển khai theo phase, nghiệm thu từng phase trước khi chuyển tiếp | ND 2026-12-13 + Prompt §14 |

## 4. Nhật ký trao đổi ND ↔ AGENT

### LOG #001 — 2026-12-13

**Người gửi:** ND

**Loại tương tác:** Requirement + chỉ đạo quy trình

**Nội dung từ ND:**
- Đọc `Mini_games_Prompt.md` (Master Prompt — Build Mini Games Hub & Basketball Arcade PWA).
- Yêu cầu triển khai theo quy trình của Profile_ND.md (THINK → PLAN → REVIEW → [DUYỆT] → IMPLEMENT → TEST → REPORT).
- Nhấn mạnh 4 lỗi cần tránh (D-16): vật lý/hoop detection nghiệm thu độc lập; touch-first; tính liên kết hệ dùng chung; vòng thử gameplay thực tế.
- Đề xuất tạo **Gameplay Test Lab** (D-17) — Agent duyệt: đây là hạng mục chính thức trong kế hoạch (P04–P05).
- Thứ tự ưu tiên D-18; triển khai theo phase, nghiệm thu từng phase (D-19).

**Phản hồi & phân tích của Agent:**
- Thư mục dự án chỉ có 2 file .md (Profile_ND.md, Mini_games_Prompt.md) — dự án mới hoàn toàn, không có code cũ/xung đột.
- Kiểm tra môi trường: Node 24.15.0, npm 12.0.2, git 2.54.0, gh auth `huyhoanghp` (scope repo+workflow) ✓.
- Xác minh dependency trên npm registry: `phaser 4.3.0` ✓ (latest 4.x), `vite 8.4.2`, `vite-plugin-pwa 2.0.0`, `react 19.3.1`, `dexie 4.4.7`. TypeScript: dùng **5.9.x stable** (TS 7.0.2 chưa tương thích typescript-eslint — bài học từ Lịch Việt).
- Lập báo cáo khảo sát + kiến trúc + kế hoạch 10 phase (P01–P10 đúng Master Prompt), nhấn mạnh: physics thuần TypeScript độc lập Phaser (test được 100%), hoop detection là state machine vật lý, Gameplay Test Lab deterministic.

**Quyết định cuối cùng:** Trình kế hoạch chi tiết — **CHỜ ND DUYỆT** trước khi scaffold.

**Ảnh hưởng đến dự án:** Toàn bộ — nền móng kiến trúc, tech stack, cấu trúc repo, lộ trình 10 phase.

**Trạng thái:** APPROVED (LOG #002)

### LOG #002 — 2026-12-13

**Người gửi:** ND

**Loại tương tác:** Approval

**Nội dung từ ND:** "DUYỆT" — phê duyệt kiến trúc + kế hoạch 10 phase + repo `mini-games-hub` public.

**Xử lý của Agent:**
- P01 → ACCEPTED. Bắt đầu P02 — App Foundation & PWA.
- Phạm vi P02: scaffold React+TS+Vite+PWA; design tokens; i18n VI/EN; Dexie schema v1 + migration + backup/restore; app shell + 12 trang (nav thật, skeleton trung thực); PWA manifest + SW autoUpdate + icons; unit test DB/backup; E2E nav + PWA + offline; tạo repo + workflow + deploy live.

**Trạng thái:** IMPLEMENTED (đang thực hiện)

### LOG #003 — 2026-12-13

**Người gửi:** Agent

**Loại tương tác:** Report — P02 hoàn thành

**Nội dung gửi ND:**
- P02 (App Foundation & PWA) hoàn thành, deploy #1 live: https://huyhoanghp.github.io/mini-games-hub/
- Bàn giao: React 19.3.1 + TypeScript 5.9.3 (strict) + Vite 8.4.2 + Dexie 4.4.7 + Phaser 4.3.0 (đã cài, dùng ở P04) + vite-plugin-pwa 2.0.0 (autoUpdate + skipWaiting + clientsClaim).
- **Dexie schema v1** (8 bảng: players, walletTx, achievements, gameProgress, inventory, settings, backups, meta) + seed (player, settings, skin-classic, schemaVersion) + migration framework (backup tự động `pre-migration-vN` → migrate trong transaction → rollback khi lỗi) + Backup/Restore JSON v1 có checksum SHA-256 (canonical JSON, loại `exportedAt` khỏi checksum — bài học từ Lịch Việt).
- **Shell 12 trang** hash-router: Splash/Home/Games/Profile/Achievements/Rewards/Shop/Basketball(mode select)/LevelSelect/Gameplay/Result/Settings — các trang chưa phát triển hiển thị trạng thái thật "Mở ở Phase X", Games 02–07 disabled (không nút giả).
- **Platform P02:** wallet earn/spend idempotent (id `kind:refId`, update balance trong transaction) · achievements defs (10 thành tích, chưa gắn engine — P03) · settings service (write-DB-first) · profile service (xp/level, bump stats).
- **i18n VI/EN tập trung** (~110 keys), theme sáng/tối/system qua design tokens + `color-scheme`.
- **PWA:** manifest 4 icons (2 maskable) + SW precache 9 entries + offline.html + **autoUpdate** + force-check `registration.update()` khi mở app/visibilitychange/focus/online (bài học Lịch Việt K1).
- **Kiểm thử:** unit 14/14 PASS (DB-TEST-01..04, BK-TEST-01..07, MIG-TEST-01..03) · E2E Playwright **14/14 PASS** trên BẢN LIVE (P2-01..P2-15 — chi tiết §7) · lint 0 error (3 warning react-refresh — chấp nhận như KI) · tsc + build sạch.
- **Deploy #1:** repo `mini-games-hub` public, run 49089077307 ✓ (build 23s + deploy 11s), live verify: HTTP 200 + 6/6 asset + E2E 14/14 trên production URL.
- **Fix trong phiên:** (1) Dexie 4 đã bỏ `.populate()` chain → dùng `db.on('populate')`; (2) checksum backup phải loại `exportedAt` (BK-TEST-02 bắt được); (3) `SCHEMA_VERSION` thiếu export làm NaN (unit bắt được); (4) port 4173 bị chiếm bởi preview project khác → E2E dùng 4188; (5) Playwright không có browser binary → dùng `channel: 'chrome'`.

**Quyết định chờ ND:** Nghiệm thu P02 (mở app live, cài PWA, đổi theme/ngôn ngữ, backup/restore) → duyệt P03.

**Trạng thái:** REPORTED

### LOG #004 — 2026-12-13

**Người gửi:** ND

**Loại tương tác:** Feedback khi nghiệm thu P02

**Nội dung từ ND:** "ND đã cài PWA thì không cho hiệu ứng vuốt dọc trên màn hình điện thoại thành refresh trang (như vậy làm mất trải nghiệm app PWA mà vẫn như là đang mở trang web vậy)" — chặn pull-to-refresh.

**Xử lý của Agent (v0.2.1, deploy #2):**
- Nguyên nhân: Chrome Android kích hoạt pull-to-refresh khi trang ở đỉnh cuộn + vuốt xuống — hành vi mặc định của viewport scroller, kể cả ở display-mode standalone.
- Fix tận gốc: `html, body { overscroll-behavior: none }` (src/styles/app.css) — chặn pull-to-refresh + hiệu ứng overscroll bounce ở cả browser lẫn PWA standalone; hành vi cuộn nội bộ không đổi.
- Thêm check E2E **P2-15** (computed style `overscroll-behavior-y = none` trên html+body).
- Bump version 0.2.1 → build → E2E 15/15 PASS (local) → deploy #2 → E2E 15/15 PASS trên live (bundle `index-DX2_xuH3.js`).

**Kiểm chứng:** Deploy #2 run 49090286947 ✓ — live E2E 15/15 PASS, P2-15 xác nhận overscroll none trên production.
**Cổng máy thật (KI-002):** ND vuốt dọc từ đỉnh trang trong PWA đã cài → KHÔNG còn refresh trang.

**Trạng thái:** IMPLEMENTED — chờ ND xác nhận trên máy thật + nghiệm thu P02.

### LOG #005 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Approval (P02) + Report (P03)

**Nội dung ND:** "Duyệt triển khai tiếp" — nghiệm thu P02 (bao gồm fix pull-to-refresh LOG #004), triển khai P03.

**Xử lý của Agent — P03 Shared Game Platform (v0.3.0, deploy #3):**

| Module | Nội dung |
|---|---|
| `platform/events.ts` | PlatformEventBus typed: `game:started/ended`, `stats:updated`, `wallet:changed`, `achievement:unlocked`, `progress:updated` |
| `platform/session.ts` | **Vòng đời lượt chơi** — điểm tích hợp MỌI game gọi: `startGameSession(gameId, mode)` → `endGameSession(sessionId, result)`: cộng coins (idempotent `sess:{id}:coins`), bumpStats (7 metric), XP/level-up, campaign stars→progress + mở màn kế, auto evaluate achievements, meta guard chống cộng dồn |
| `platform/achievements/engine.ts` | Engine 10 thành tích: metric từ player.stats + sum wallet; unlock 1 lần + thưởng xu idempotent (`ach:{id}`); toast qua bus khi unlock |
| `platform/progress.ts` | save/load/merge (starsMax/scoreMax), campaign `highestUnlocked` |
| `platform/inventory.ts` | isOwned/grantItem (P08 dùng) |
| `platform/debugBridge.ts` | `window.__mgh` — bridge kiểm thử: session/wallet/achievements/progress (ADR-011 — cho E2E + Gameplay Test Lab gọi cùng code path game thật) |
| `games/types.ts` | GameModule interface (createInstance/destroy) — hợp đồng cho P04+ |
| UI | AppShell boot → initPlatform (boot evaluate + toast achievement); PlayerStats mở rộng swishes/campaignStars/perfectLevels |

**Kiểm thử:**
- Unit **31/31 PASS**: WALLET-01..05 (idempotent refId, INSUFFICIENT, INVALID_AMOUNT) · ACH-01..04 (unlock+thưởng 1 lần, metric coinsEarned) · PROG-01..03 (round-trip, starsMax) · SESS-01..05 (stats+coins+xp tích hợp, idempotent replay, campaign stars + mở màn, level-up 250xp→Lv2)
- E2E **12/12 PASS trên LIVE** (P3-01..12): bridge → session end → Home coins 90 + Lv2 · Rewards 4 giao dịch · Achievements 3 unlocked · Profile stats · **idempotency replay** · persist sau reload · progress round-trip · games 02–07 vẫn coming-soon · 0 console error
- Regression P02: **15/15 PASS**
- Lint 0 error · tsc + build sạch

**Deploy #3:** run 49091136736 ✓ — E2E live P03 12/12 + P02 15/15.

**Ý nghĩa với lỗi #3 của ND:** tính liên kết đã có bằng chứng — 1 lượt chơi cập nhật ĐỒNG THỜI wallet + thành tích + stats + progress + XP/level, hiển thị đúng trên 4 trang, bền sau reload, không cộng dồn khi replay.

**Trạng thái:** REPORTED — chờ ND nghiệm thu P03 → duyệt P04 (Basketball core + Gameplay Test Lab).

### LOG #006 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Bug report + yêu cầu tính năng

**Nội dung ND:** Trên điện thoại, app vẫn đang chạy phiên bản 0.2.1. Yêu cầu: **khi có phiên bản mới phải thông báo trên điện thoại để ND click cập nhật**.

**Xử lý của Agent — P03.1 Update Prompt (v0.3.1, deploy #4):**

| Hạng mục | Nội dung |
|---|---|
| Nguyên nhân ND thấy 0.2.1 | SW mode autoUpdate cũ: SW mới tự cài + activate ngầm nhưng trang đang chạy vẫn là bản cũ đến khi tắt/mở lại — không có thông báo nào |
| `vite.config.ts` | Đổi `registerType: 'prompt'`, bỏ `skipWaiting`/`clientsClaim` → SW mới **chờ** ở trạng thái waiting; `injectRegister: null` (đăng ký thủ công) |
| `UpdatePrompt.tsx` (mới) | `registerSW({ onNeedRefresh })` → khi có bản mới hiện **banner nổi trên BottomNav**: "Phiên bản mới đã sẵn sàng!" + nút **[Cập nhật ngay]** + nút đóng (✕); bấm cập nhật → gửi SKIP_WAITING → SW mới nhận quyền → tự reload vào bản mới. i18n VI/EN (`update.*`) |
| Kiểm tra update chủ động | `useSwUpdateGuard` giữ nguyên: gọi `reg.update()` lúc mở app + khi focus/visible/online |
| E2E bổ sung | P3-13: Settings hiển thị đúng version khớp package.json · P3-14: banner KHÔNG hiển thị khi chưa có bản mới |

**Kiểm thử:** Unit 31/31 · E2E P03 **14/14 PASS trên LIVE** (thêm P3-13/14) · Regression P02 15/15 PASS · Lint + build sạch · SW generate đúng cơ chế prompt (lắng nghe SKIP_WAITING, không auto-activate).

**Deploy #4:** run 49092061415 ✓ — live bundle `index-CVyUtJXh.js`.

**Lưu ý chuyển tiếp một lần (do máy ND đang chạy 0.2.1 — bản cũ KHÔNG có banner):**
1. Mở app → (ngầm SW 0.3.1 được tải, chờ) → màn hình vẫn hiện 0.2.1 → **tắt hẳn app** (xóa khỏi đa nhiệm)
2. Mở lại → chạy 0.3.1 → xác nhận ở Cài đặt → Giới thiệu: **Phiên bản 0.3.1**
3. Từ phiên bản này trở đi: mỗi lần có bản mới, banner "Phiên bản mới đã sẵn sàng! [Cập nhật ngay]" sẽ tự hiện ngay trong app → ND bấm 1 cái là xong, không cần tắt/mở lại.

**Trạng thái:** REPORTED — chờ ND kiểm tra trên điện thoại (2 bước chuyển tiếp một lần ở trên), sau đó nghiệm thu P03 + P03.1 → duyệt P04.

### LOG #007 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Approval

**Nội dung ND:** "Duyệt và tiếp tục thực hiện pha tiếp" — nghiệm thu P03 + P03.1 (đã xác nhận cơ chế thông báo cập nhật), triển khai P04.

**Xử lý của Agent:** Bắt đầu **P04 — Basketball core**: physics thuần TS (fixed timestep), hoop detection state machine, SwipeInput, trajectory preview (cùng integrator), Phaser 4 scene + React bridge, sân 2.5D cơ bản, Gameplay Test Lab v1 (headless sim + bất biến + E2E CDP swipe thật).

**Trạng thái:** IN PROGRESS.

### LOG #008 — 2026-12-13

**Người gửi:** AGENT → ND

**Loại tương tác:** Report (P04)

**Nội dung — P04 Basketball Core (v0.4.0, deploy #5):**

| Module | Nội dung |
|---|---|
| `physics/types.ts` | PhysicsConfig: gravity 9.81, **dt 1/240s**, ball 0.115m, rim (0, 3.05, 4.6) r=0.2286 + tube 0.02, board z=4.98, **madeRadius 0.33** (forgiveness arcade — cấu hình rõ) |
| `physics/integrator.ts` | Semi-implicit Euler fixed timestep + `simulateTrajectory` (preview dùng CÙNG integrator) |
| `physics/collisions.ts` | Vành = **torus đúng** (tube 0.02 — sửa bug tube=ballR khiến bóng giữa lỗ rổ vẫn "chạm vành"), bảng (plane + rect), sàn (restitution) |
| `physics/hoop.ts` | **ShotResolver state machine**: MADE (xuyên mặt phẳng vành từ trên xuống trong madeRadius), SWISH (made + 0 contact), MISS (floor/timeout/past-hoop); idempotent theo shotId; rim/board contact tracked → rim-only không bao giờ điểm |
| `physics/simulation.ts` | `simulateShot` headless — cùng stepping với scene |
| `launch.ts` | swipe→vận tốc: **power chủ yếu theo độ dài kéo** (deterministic, chống-flake E2E), speed bonus nhỏ; góc ném 58°; chuẩn hóa theo viewport |
| `input/swipeInput.ts` | Pointer events thuần: swipe lên = ném; tap ngắn/vuốt xuống/cancel bị loại |
| `scenes/GameplayScene.ts` | Phaser 4: sân 2.5D (sàn + bảng + vành ellipse + lưới), bóng, preview dots, fixed-step accumulator, HUD callback → React |
| `BasketballGame.ts` | GameModule: mount Phaser vào container, destroy sạch (nav lặp 3 lần không leak) |
| `testlab/` | **Gameplay Test Lab v1**: quét dải vận tốc + 4 bất biến |

**Lỗi lab đã bắt & sửa (bằng chứng quy trình ND yêu cầu):**
1. **Torus sai** — tube = ballRadius → bóng ở giữa lỗ rổ vẫn va vành → 0% ghi điểm toàn ma trận → tube 0.02.
2. **Band hẹp + hỗn loạn** — dao động vành bật ra/funnel vào thất thường → dt 240Hz + restitution 0.3 + damping.
3. **Sensitivity dz/dv lớn** — góc 52°→**58°** giảm một nửa → band liền mạch.
4. **Viewport mismatch** — scene map swipe theo canvas (517px) thay vì viewport (844px) → cú vuốt chuẩn thành v=10.5 → đồng bộ launchVp = window inner.
5. **Contact type thiếu** — TS build bắt → thêm `Contact`.

**Kết quả calibration (lab):** dải ghi điểm **[7.65–7.85] + bank-shot [8.1–8.4]**; cú vuốt chuẩn E2E (450px/150ms) → **SWISH**; tỉ lệ vào rổ fine-scan ≈ 17% (skill-based).

**Kiểm thử:**
- Unit + Lab **58/58 PASS**: INTEG 3 · PROJ 3 · HOOP 10 (độc lập, gồm idempotent + rim-only không điểm) · SWIPE 5 (jsdom) · WALLET 5 · ACH 4 · PROG(platform) 3 · SESS 5 · DB 4 · BK 7 · MIG 3 · LAB 6 (calibration + canonical + 4 bất biến)
- E2E **P04 6/6 PASS trên LIVE** — **CDP real-touch**: vuốt chuẩn → bóng bay → +2 điểm (physics thật, không fake); ném yếu → không điểm; nav lặp không leak; 0 console error
- Regression: P03 14/14 + P02 15/15 PASS

**Deploy #5:** run 49093505626 ✓ — E2E live P04 6/6 + P03 14/14 + P02 15/15.

**Trạng thái:** REPORTED — chờ ND chơi thử Endless trên điện thoại + nghiệm thu P04 → duyệt P05 (collision/scoring hardening + lab mở rộng).

### LOG #009 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Chỉ đạo lớn — PROJECT QUALITY RECOVERY

**Nội dung ND:** Đánh giá sản phẩm hiện tại "còn cách rất xa yêu cầu và kỳ vọng ban đầu". Ra đặc tả nâng cấp chất lượng toàn diện: đồ họa premium (không placeholder), game feel thật (cầm bóng — ném — lưới phản ứng), âm thanh + FX đầy đủ, hoàn thiện 3 chế độ + 20 màn + skins/shop/reward, quy trình mới Q00–Q06, 5 tiêu chuẩn nghiệm thu nghiêm ngặt (không placeholder — điều khiển tự nhiên — có âm thanh/FX — đủ 3 chế độ — nghiệm thu bằng bằng chứng production chứ không phải báo cáo agent). Yêu cầu: KHÔNG làm lại từ đầu, giữ module đã tốt, tạo điểm khôi phục Git, bắt đầu bằng Q00 audit, trình kế hoạch chờ duyệt trước khi sửa lớn.

**Các quyết định ND chốt mới (ghi vào §3):**
- **D-20:** 5 tiêu chuẩn nghiệm thu nghiêm ngặt (S1–S5) là rào cản duyệt bắt buộc cho mọi phase Q.
- **D-21:** Cấm đồ họa placeholder ở bản nghiệm thu cuối (bóng tròn đơn sắc/sân chữ nhật/lưới đường thẳng = FAIL).
- **D-22:** Điều khiển phải "chạm bóng → giữ → vuốt → thả"; hướng vuốt quyết định hướng bóng; không nhận ném khi chạm ngoài vùng bóng.
- **D-23:** Mỗi sự kiện gameplay phải có hình + chuyển động + âm thanh đồng bộ.
- **D-24:** 3 chế độ + 20 màn phải có luật thật khác nhau; shop/reward hoạt động thật.
- **D-25:** Nghiệm thu bằng bằng chứng production (ảnh/video/test/FPS), không bằng báo cáo tự khai.
- **D-26:** Trạng thái chuẩn: CODED / RUNNING / TESTED / REVIEW REQUIRED / ACCEPTED — cấm ghi hoàn thành khi mới code.

**Xử lý của Agent — Q00 QUALITY AUDIT (hoàn thành, chưa sửa code):**
1. Điểm khôi phục: tag **`v0.4.0-q00-baseline`** (pushed).
2. Baseline test chạy lại: unit+lab **58/58 PASS**; E2E 35/35 (đã live xác minh deploy #5).
3. **Chụp 15 ảnh production** (Chromium + CDP real-touch): phone ×11, tablet dọc/ngang, desktop ×2 → `docs/audit-screenshots/`.
4. Đánh giá trung thực theo S1–S5: **cả 4 tiêu chuẩn sản phẩm FAIL** (chi tiết trong audit): bóng tròn cam đơn sắc; sân 2 hình chữ nhật; lưới 5 đường thẳng; **bóng spawn đè lên lưới rổ**; 60% màn hình trống; tablet ngang bị ép cột 9/13 giữa màn hình trắng; 0 âm thanh; chạm anywhere là ném được; góc ném cố định 58° phá ngữ nghĩa hướng vuốt; chỉ 1 sân tập — 0/20 màn, 0 result, shop chưa mua được.
5. Đối chiếu Master Prompt: §7.1/7.2/7.5/7.6/7.7/7.8/7.9/7.10 = THIẾU hoặc SAI; §7.3/7.4 physics+hoop = ĐẠT lõi (giữ nguyên).
6. Nguyên nhân gốc: thứ tự phase đặt graphics/audio sau mechanics; không có asset pipeline; tiêu chí nghiệm thu thuần kỹ thuật.
7. Bảng Giữ/Sửa/Bổ sung + kiến trúc nâng cấp + kế hoạch **Q01–Q06** với tiêu chí nghiệm thu + bằng chứng bắt buộc từng phase.
8. Sửa README đồng bộ trạng thái (production = v0.4.0 `ca42531` deploy #5; track Q thay thế P05–P10).

**Sản phẩm Q00:** `docs/QUALITY_AUDIT.md` + `docs/audit-screenshots/*` (15 ảnh) + `scripts/pw-audit.cjs` (đọa chụp có thể chạy lại) + README đồng bộ.

**Trạng thái: REVIEW REQUIRED — chờ ND duyệt kế hoạch Q01–Q06 + kiến trúc đề xuất (audit §7–§8). Không triển khai Q01 trước khi được duyệt.**

### LOG #010 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Duyệt — triển khai Q01

**Nội dung ND:** "Duyệt" (phê duyệt Q00 + kế hoạch Q01–Q06; cho phép triển khai Q01 — visual redesign + vertical slice).

**Xử lý của Agent — Q01 (hoàn thành, deploy #6):**

1. **Asset pipeline** `scripts/generate-assets.mjs` (SVG authored + sharp, seed mulberry32): 9 assets tự thiết kế trong `public/game/` — arena-bg-portrait (720×1280), arena-bg-landscape (1280×820), hoop-back (bảng+giá đỡ, pole vẽ động), rim-front/back (2 lớp để bóng chèn giữa), ball-base (vân pebble), ball-seams (may bóng, xoay độc lập), shadow, particle-soft. License: `docs/ASSETS.md` (100% tự thiết kế, không bên thứ ba). Art direction: `docs/VISUAL_DIRECTION.md`.
2. **Audio engine** `audio/sfx.ts` — WebAudio synth offline 100% (throw/bounce/rim/board/net/perfect/floor/click), noise buffer dùng chung, `ensureAudio()` ở pointerdown đầu (autoplay policy), gain = masterVolume × sfxVolume (settings, cache 5s).
3. **GameplayScene rewrite**: preload bg theo hướng máy; lớp depth bg→hoop-back→shadow→ball(2 lớp, spin −9 rad/s khi bay)→rim-front→net verlet→particles→flash text; **net verlet 8×5** ghim ellipse vành, tương tác đẩy bóng, diamond strands; camera 3 mốc (idle zoom 1.15 quanh 0.62H → nắm 1.28 → bay 1.0 cả sân → về idle); rim shake ±3px + camera.shake; squash/stretch khi nảy sàn; trail ghost; confetti 18 hạt khi ghi điểm; flash "PERFECT! +3 / VÀO RỔ! +2 / MISS".
4. **Sửa 3 lỗi audit bằng chứng thực (không phá physics)**: (a) `projection.ts` tách hệ số dọc ppmY=H/5.2 — bóng idle tách khỏi lưới, rổ lên 1/3 trên; unit 58/58 KHÔNG ĐỔI; (b) Scale.NONE + canvas = kích thước host — hết letterbox; có resize handler; (c) `.page:has(.gamepage)` max-width 1080px trên màn ≥900px — hết ép cột tablet ngang/desktop.
5. **Platform**: `GameInstance.pause()/resume()` (types additive); GameplayPage HUD compact + nút ⏸ + overlay pause (Tiếp tục / Về sân bóng); i18n swish='PERFECT! +3' + keys pause/resume/exit; `__mgh.fps()` đo 60 frame thật.
6. **Verification**: lint 0 error; **unit+lab 58/58** (physics bất biến đúng ràng buộc Q01); E2E **P04 8/8** (thêm P4-07 FPS ≥50 → đo 60, P4-08 pause, P4-09 0 console error) + **P03 14/14** + **P02 15/15** local; deploy #6 → **live 37/37 PASS**.
7. **Bằng chứng S1–S3**: 15 ảnh after-Q01 local + 15 ảnh after-Q01-live trong `docs/audit-screenshots/`; FPS=60; audio synth (cần thiết bị thật kiểm cuối — KI-002).

**Trạng thái: TESTED + REVIEW REQUIRED — chờ ND xem ảnh production v0.5.0 + chơi thử (âm thanh/FX/cảm ứng) → ACCEPTED Q01.**

### LOG #011 — 2026-12-13

**Người gửi:** ND → Agent

**Loại tương tác:** Chỉ đạo — TARGETED FIX (Q01.1): bóng xuyên rổ & lưới chân thực

**Nội dung ND:** Đánh giá trải nghiệm tổng thể tốt hơn, cơ chế vuốt ổn; nhưng **bóng đi vào rổ chưa chân thực** — chuyển động bóng+lưới khi ghi điểm chưa tạo cảm giác xuyên qua. Yêu cầu sửa tập trung: (A) bóng freeze sau khi điểm — phải bỏ; (B) net nâng cấp tương tác theo không gian; (C) occlusion theo vị trí bóng; (D) mở rộng ShotResolution với dữ liệu cắt plane thật; state machine READY→AIMING→FLYING→SCORED→PASSING_THROUGH_NET→FALLING_BELOW_HOOP→SETTLING→READY; lab T01–T10; 8 tiêu chí quan sát §10; giữ nguyên mọi thứ đang tốt.

**Xử lý của Agent (hoàn thành, deploy #7 v0.5.1):**

1. **Audit xác nhận đủ 4 issue** (bóng đóng băng 760ms rồi teleport; net 2D screen-space heuristic; net depth 3.1 phủ cả bóng lẫn rim-front; ShotResolution thiếu plane data).
2. **ISSUE D:** `ShotResolution.plane` = `{point, vel, time, offsetRatio, sideX}` nội suy chính xác giao plane vành từ bước 240Hz (hoop.ts) — hiệu ứng dùng dữ liệu physics thật.
3. **ISSUE A:** state machine mới — physics chạy liên tục sau khi ghi điểm; SCORED → bóng tiếp tục xuyên lưới → FALLING (nảy sàn thật) → SETTLING (fade mềm, không teleport); scoring 1 lần duy nhất (resolver guard).
4. **ISSUE B:** net verlet **2.5D world-space** 8×5 (row0 ghim ellipse vành, links dọc/chéo/ngang, gravity 6.5, damping 0.962, 3 iterations); tương tác = push-out mặt cầu + drag theo simVel (one-way — không đổi quỹ đạo).
5. **ISSUE C:** net tách **2 mesh back (2.2) / front (2.8)** theo z so với bóng: bg→board→rim-back→net-back→**ball**→net-front→rim-front.
6. **Audio/FX:** thêm `netExit` (thoát đáy lưới) + `crowd` (cheer nhẹ); confetti chỉ cho PERFECT (10 hạt); bỏ shake khi swish; rim spark 3 hạt.
7. **Lab T01–T10 + 2 bất biến** — 12 test mới PASS; **unit+lab 70/70** (58 cũ KHÔNG ĐỔI); E2E local 37/37 (P4-04 nới chờ 2300ms đúng nhịp settle).
8. **Bằng chứng hình ảnh:** `scripts/pw-capture-pass.cjs` quay 18 frame/cú (CDP, 115ms/frame) — **swish-1 (PERFECT +3)** và **rim-make-3 (made +2 sau chạm vành)** đạt 8/8 tiêu chí §10; filmstrip `docs/pass-through-frames/*-filmstrip.jpeg`.
9. **Deploy #7** run 49102445603 ✓ → **E2E live 37/37**; 15 ảnh `after-pass-through`; FPS 60; auto-quality <45fps.

**Trạng thái: TESTED + REVIEW REQUIRED — chờ ND chơi thử v0.5.1 (cảm ứng + âm) → ACCEPTED Q01.1.**

## 5. Báo cáo thực hiện theo Phase

### P01 — PROJECT AUDIT & ARCHITECTURE (đang thực hiện)

**Mục tiêu:** Khảo sát môi trường, chốt kiến trúc, kế hoạch 10 phase, kế hoạch kiểm thử, khung tài liệu; tạo log dự án.

**Kết quả khảo sát:**
- Thư mục: chỉ `Profile_ND.md` + `Mini_games_Prompt.md` → dự án xanh (greenfield), không rủi ro phá code cũ.
- Môi trường & dependency: đã xác minh (xem LOG #001).
- Tài sản tái sử dụng từ Profile_ND.md: quy trình duyệt phase, PWA autoUpdate + force-check, Playwright CDP real-touch cho cảm ứng, regression suite, secret scan trước push, xác minh live sau deploy, bảng Version↔Phase↔Deploy↔Commit.

**Kiến trúc đề xuất:** xem `docs/ARCHITECTURE.md` (tạo khi ND duyệt P01) — tóm tắt:

```
React 19 (Shell/Nav/Pages)  ←— typed bridge —→  Phaser 4.3 (Game 01 Basketball)
        │                                              │
        ├── src/platform/ (dùng chung 7 games)         ├── src/games/basketball/
        │   ├── registry/  GameModule interface        │   ├── scenes/   (Boot/Gameplay/Result)
        │   ├── profile/   PlayerProfile               │   ├── physics/  (PURE TS — không phụ thuộc Phaser)
        │   ├── wallet/    Reward Wallet (idempotent)  │   │   ├── integrator.ts  (fixed timestep)
        │   ├── achievements/                          │   │   ├── collisions.ts  (rim/backboard/floor)
        │   ├── progress/  GameProgress per game       │   │   ├── hoop.ts       (state machine Made/Swish/Rim/Board/Miss)
        │   ├── inventory/ skins ownership             │   │   └── projection.ts (3D → 2.5D)
        │   ├── settings/                              │   ├── input/     SwipeInput (pointer events, sensitivity)
        │   └── events/    PlatformEventBus            │   ├── scoring/  (config-driven, 1 shot 1 kết quả)
        ├── src/db/        Dexie v1 + migration +      │   ├── modes/    campaign/timeAttack/endless
        │                  backup + DataBackend iface  │   ├── levels/   20+ cấu hình data-driven
        ├── src/i18n/      VI/EN tập trung             │   ├── assets/   skins, fx
        └── src/styles/    design tokens               │   └── audio/    SFX/BGM + settings
testlab/            GAMEPLAY TEST LAB (deterministic sim + batch swipe matrix + trajectory log)
scripts/            Playwright E2E (unit nếu lab, CDP real-touch cho canvas)
docs/               8 file bàn giao theo Master Prompt §13
```

**Sơ đồ luồng một cú ném (cốt lõi chống lỗi #1):**
1. SwipeInput (Pointer Events trên canvas) → vector vuốt {dx, dy, duration, length} → `computeLaunch()` (module riêng, có sensitivity config, chuẩn hóa theo màn hình) → vận tốc ban đầu (vx, vy, vz).
2. Physics thuần TS: fixed timestep 120Hz, gravity, spin; projection 3D→2.5D để render; **cùng integrator chạy headless trong Test Lab**.
3. Hoop state machine: theo dõi vị trí + vận tốc bóng qua mặt phẳng vành; phân loại MADE (xuyên vùng vành từ trên xuống, ngược hướng trọng lực), SWISH (made + không chạm vành/bảng), RIM_BOUNCE, BACKBOARD_BOUNCE, MISS; idempotent theo `shotId`.
4. ScoringEngine nhận kết quả vật lý (không bao giờ nhận "animation kết thúc") → điểm theo config → Wallet/Progress qua PlatformEventBus.
5. Test Lab: batch ma trận vuốt (góc × độ dài × tốc độ) × level config → phân bố MADE/SWISH/RIM/MISS + quỹ đạo JSON → assert bất biến (không double-score, rim-only ≠ made, mọi màn có ≥1 cú vuốt chuẩn ghi điểm).

**Danh sách file dự kiến (chính):** `package.json`, `vite.config.ts` (PWA), `tsconfig.json`, `eslint.config.js`, `.gitignore`, `.env.example`, `index.html`, `.github/workflows/deploy.yml`, `src/app/**` (shell + 12 trang), `src/platform/**` (8 module), `src/db/**` (schema/migration/backup), `src/games/basketball/**` (scenes/physics/input/scoring/modes/levels/assets/audio), `src/games/registry.ts` (7 game, 02–07 COMING_SOON), `testlab/**`, `scripts/pw-*.cjs`, `docs/` (8 file), `public/` (icons, offline, audio), `README.md`, `chat_mini_games.md` ✓ (đã tạo).

**Kế hoạch 10 phase (mỗi phase có mục tiêu/công việc/file/tiêu chí hoàn thành/kiểm thử):**

| Phase | Nội dung chính | Tiêu chí nghiệm thu (tóm tắt) |
|---|---|---|
| P01 | Audit + kiến trúc + kế hoạch + docs khung + log | ND duyệt kế hoạch |
| P02 | Scaffold React+TS+Vite+PWA; tokens; i18n; Dexie schema v1 + migration + backup/restore; shell + 12 trang (nav thật, không nút giả — trang chưa có nội dung ghi rõ); deploy pipeline + repo | unit DB/backup PASS; E2E nav + PWA installable + offline shell; deploy live xác minh |
| P03 | Platform dùng chung: registry + GameModule interface; profile; wallet (lịch sử, chống trùng); achievements engine; progress; inventory; settings; PlatformEventBus. Game 02–07 đăng ký COMING_SOON | unit wallet/achievement/progress/integration PASS; E2E profile + rewards hiển thị |
| P04 | **Basketball core**: Phaser 4 scene; SwipeInput module; physics thuần (gravity/parabol/projection/rotation); hoop detection state machine; trajectory preview (cùng integrator — không fake curve); sân 2.5D cơ bản; **Gameplay Test Lab v1** (headless sim + bất invariant + E2E CDP swipe thật) | Unit physics/hoop ĐỘC LẬP PASS; lab: ma trận vuốt cho kết quả hợp lý; E2E ném được + ghi điểm đúng qua rổ; không điểm khi chỉ chạm vành |
| P05 | Physics & scoring hardening: va chạm vành (torus)/bảng/sân + restitution + spin; scoring config (10/xa+5/swish+5/combo); 1 shot 1 kết quả; lab mở rộng (mọi trường hợp vành/bảng/qua rổ) | Unit collisions + scoring PASS; lab báo cáo phân bố; kết quả ổn định independent FPS |
| P06 | 3 chế độ THẬT: Campaign 20 màn data-driven (1–3 sao, mở khóa, thưởng); Time Attack 60s + combo + best; Endless 3 miss + khó tăng + thống kê; result screen + nhận thưởng | Unit progression/modes PASS; E2E đủ 3 chế độ + lưu best + thưởng vào wallet |
| P07 | Graphics & audio: trail/shadow/net/rim impact/particles (ngân sách FPS, giảm hiệu ứng máy yếu); 10+ SFX + BGM; settings âm thanh + rung; xử lý autoplay policy | FPS đo ≥ 55 mobile tầm trung (emulation); audio E2E; settings mute/volume |
| P08 | 8 ball skins (preview/own/unlock/giá/hiệu ứng); Ball Shop; liên kết rewards: achievement → wallet, level → XP, unlock thật | Unit shop/inventory PASS; E2E mua + trang bị + mở khóa bằng xu |
| P09 | QA & performance: regression toàn bộ; ma trận viewport (phone nhỏ/lớn, tablet dọc/ngang, desktop); FPS profile; memory leak check; offline verify; audit sâu tự động | Toàn bộ suite PASS; không leak; offline chơi được |
| P10 | Finalization: 8 docs hoàn chỉnh + README + hướng dẫn; báo cáo cuối 14 mục kèm bằng chứng; deploy live; nghiệm thu ND | ND nghiệm thu ACCEPTED |

**Rủi ro kỹ thuật:**

| # | Rủi ro | Giảm thiểu |
|---|---|---|
| R-01 | TS 7 chưa tương thích typescript-eslint | Dùng TS 5.9.x stable (kinh nghiệm Lịch Việt) |
| R-02 | Phaser 4 API mới — ví dụ Internet đa số là Phaser 3 | Đối chiếu docs chính thức Phaser 4; không copy code cũ |
| R-03 | Cảm ứng canvas: scroll/trình duyệt giành cử chỉ, touchcancel | `touch-action: none` vùng game; pointer events; test CDP real-touch (bài học B-9…B-12) |
| R-04 | Tuning vật lý 2.5D khó bằng mắt | Gameplay Test Lab deterministic + calibration "mọi màn có cú vuốt chuẩn ghi điểm" |
| R-05 | Audio autoplay bị chặn | Resume AudioContext sau tương tác đầu tiên |
| R-06 | Phaser instance lifecycle khi điều hướng → leak | Single instance + destroy đúng cách; test điều hướng lặp |
| R-07 | PWA giữ bundle cũ | autoUpdate + force-check `registration.update()` (bài học Lịch Việt) |
| R-08 | React/Phaser tranh quyền input | Ranh giới rõ: Phaser nhận input trong canvas; React HUD overlay `pointer-events: none` (trừ nút Pause) |

**Kế hoạch kiểm thử (đầy đủ theo Prompt §11 + Lab):** UNIT (Swipe Vector, Launch Force, Ball Physics, Hoop Detection, Scoring, Combo, Level Progression, Wallet, Achievement, Save Migration) · INTEGRATION (React↔Phaser Bridge, Registry, Profile, Game Save, Reward System) · E2E (12 kịch bản Prompt §11) · DEVICE (5 cấu hình viewport) · **GAMEPLAY LAB** (ma trận vuốt × level; phân bố kết quả; bất biến vật lý).

**Kết luận P01:** Hoàn thành phần khảo sát + kế hoạch. **Trạng thái: REVIEW REQUIRED — chờ ND duyệt** (kèm 2 xác nhận: ① repo `mini-games-hub` public ② duyệt kiến trúc + 10 phase).

### P02 — APP FOUNDATION & PWA (hoàn thành kỹ thuật — chờ nghiệm thu)

**Mục tiêu:** Nền móng app + PWA cài được + lưu trữ bền vững + deploy pipeline.

**Phạm vi:** Scaffold, tokens, i18n, DB v1 + migration + backup, shell 12 trang, platform tối thiểu, PWA autoUpdate, repo + CI/CD. Chưa gồm: platform engine đầy đủ (P03), gameplay (P04+).

**Công việc đã thực hiện:**
- Scaffold: React 19.3.1 + TypeScript 5.9.3 strict + Vite 8.4.2 + Dexie 4.4.7 + dexie-react-hooks + Phaser 4.3.0 (cài sẵn cho P04) + vite-plugin-pwa 2.0.0 (autoUpdate).
- Base path `/mini-games-hub/` xử lý đúng GitHub Pages; hash router (chống 404 SPA).
- Design tokens: light/dark/system (`color-scheme` + biến CSS), safe-area insets, tap target ≥ 44px, max-width 560px.
- i18n VI/EN tập trung ~110 keys, `translate()` có params.
- DB v1: 8 bảng + seed + migration framework (registry `migrations[]`, backup `pre-migration-vN` trước, transaction + rollback) + backup/restore file JSON checksum SHA-256 (canonical, loại exportedAt) + prune 10 bản.
- Platform: wallet idempotent (`kind:refId`), profile xp/level/stats, settings service, achievements defs (10), skins catalog (8).
- Shell: Splash → Home; BottomNav 5 tab (touch ≥44px, safe-area); Toast + Confirm dialogs; SW force-check.
- PWA: manifest standalone + 4 icons (maskable) + offline.html + SW precache 9 entries.
- CI/CD: `.github/workflows/deploy.yml` (lint → test → build → Pages), repo public `mini-games-hub`.

**File đã tạo (chính):** `package.json`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `.gitignore` (loại `Profile_ND.md` khỏi repo), `.env.example`, `.github/workflows/deploy.yml`, `README.md`, `public/{favicon.svg, offline.html, icons/*}`, `scripts/{generate-icons.mjs, pw-phase2.cjs}`, `src/main.tsx`, `src/vite-env.d.ts`, `src/app/{AppShell,router}.tsx`, `src/app/components/{BottomNav,Toast,Confirm,ComingSoon}.tsx`, `src/app/pages/*` (12 trang), `src/db/{types,db,migrations,backup}.ts` + 3 test files, `src/i18n/{dictionaries,index}`, `src/platform/{wallet,profile,settings}`, `src/platform/achievements/defs.ts`, `src/platform/inventory/skins.ts`, `src/games/registry.ts`, `src/styles/{tokens,app}.css`.

**Lỗi phát hiện & đã sửa:** Dexie 4 bỏ `.populate()` chain → `on('populate')`; checksum backup chưa loại `exportedAt` (BK-TEST-02 bắt); thiếu export `SCHEMA_VERSION` → NaN (unit bắt); E2E nhầm index seg-btn; Playwright binary → `channel: 'chrome'`.

**Rủi ro:** 3 warning ESLint react-refresh (chỉ ảnh hưởng Fast Refresh dev — KI-003); PWA install trên máy thật cần ND xác nhận (KI-002).

**Kết quả kiểm thử:** Xem §7. Unit 14/14 PASS · E2E 14/14 PASS trên bản LIVE.

**Kết luận:** P02 hoàn thành kỹ thuật + triển khai. **Trạng thái nghiệm thu: TESTING — chờ ND.**

### P03 — SHARED GAME PLATFORM (hoàn thành kỹ thuật — chờ nghiệm thu)

**Mục tiêu:** Hệ dùng chung liên kết 7 games: PlatformEventBus, vòng đời lượt chơi (session), wallet engine, achievements engine, progress, inventory, GameModule interface — "một lượt chơi cập nhật mọi thứ".

**Công việc đã thực hiện:**
- `platform/events.ts` — PlatformEventBus typed (5 event type); handler lỗi được bắt, không làm sập game.
- `platform/session.ts` — vòng đời lượt chơi (điểm tích hợp duy nhất mọi game gọi): `startGameSession` → sessionId; `endGameSession`: cộng coins game (idempotent `sess:{id}:coins`), bumpStats 7 metric, XP/level-up, campaign stars merge + mở màn kế (`highestUnlocked`), auto evaluate achievements; meta guard `sess:{id}:done` chống cộng dồn khi replay.
- `platform/achievements/engine.ts` — evaluate 10 thành tích từ metrics (stats + sum walletTx); unlock 1 lần; thưởng xu idempotent (`ach:{id}`); emit `achievement:unlocked` → toast.
- `platform/progress.ts` — save/load/merge (starsMax, scoreMax) cho slot bất kỳ (campaign/level:N/endless).
- `platform/inventory.ts` — isOwned/grantItem (chuẩn bị P08 shop).
- `games/types.ts` — GameModule interface (createInstance/destroy) — hợp đồng Phaser P04+.
- `platform/debugBridge.ts` — `window.__mgh` (ADR-011): session/wallet/achievements/progress — E2E + Gameplay Test Lab chạy CÙNG code path game thật (không fake).
- `platform/init.ts` + AppShell: boot evaluate + toast achievement qua useToast.
- `db/types.ts`: PlayerStats +swishes/campaignStars/perfectLevels; `db.ts`: `export let db` + `setDbForTests` (ESM live binding cho unit test).

**Lỗi phát hiện & đã sửa (bắt bởi test/tsc):** import path sai trong `achievements/engine(.test).ts` (`../db/db` → `../../db/db` — module không tìm thấy); generic handler của bus gây TS2339 → đơn giản hóa handler nhận union + narrow; SettingsPage reset stats thiếu 3 field mới (TS2322); debugBridge shorthand sai tên (TS18004/2552); test E2E tự dùng sai sessionId replay (P3-08) + reload nhầm route (P3-09) — sửa test, không phải code.

**Kết quả kiểm thử:** Xem §7. Unit 31/31 PASS · E2E P03 12/12 PASS trên LIVE · regression P02 15/15 PASS.

**Kết luận:** P03 hoàn thành kỹ thuật + triển khai. **Trạng thái nghiệm thu: TESTING — chờ ND.** Việc kế tiếp: P04 Basketball core + Gameplay Test Lab.

### P04 — BASKETBALL CORE (hoàn thành kỹ thuật — chờ nghiệm thu)

**Mục tiêu:** Gameplay ném bóng THẬT: physics thuần TS verifiable, hoop detection state machine, cảm ứng swipe, preview cùng integrator, Test Lab v1. (Trọng tâm lỗi #1 + #4 của ND.)

**Phạm vi:** Chế độ Endless-lite (sân tập) chơi được thật; campaign/time-attack còn khóa đến P06. Graphics tối thiểu (P07 polish), scoring cơ bản (P05 config).

**Kiến trúc chống lỗi #1:** physics THUẦN TS (không phụ thuộc Phaser) — scene, preview, headless lab **dùng chung integrator + resolver**; mọi kết quả cú ném do state machine quyết định từ vị trí/vận tốc, KHÔNG bao giờ từ animation.

**Xem LOG #008** cho chi tiết module, 5 lỗi lab bắt được và calibration (dải điểm [7.65–7.85] + bank [8.1–8.4], canonical → SWISH, make-rate ≈ 17%).

**File đã tạo:** `src/games/basketball/physics/{types,integrator,collisions,hoop,simulation,projection}.ts` + `physics.test.ts` + `hoop.test.ts`, `input/swipeInput.ts` + test, `launch.ts`, `scenes/GameplayScene.ts`, `BasketballGame.ts`, `testlab/basketball.lab.test.ts`, `scripts/pw-phase4.cjs`. Sửa: `BasketballPages.tsx` (endless chơi được), i18n +8 keys, CSS game-host/HUD, registry 0.4.0, jsdom (dev).

**Kết luận:** P04 hoàn thành kỹ thuật + triển khai. **Trạng thái nghiệm thu: TESTING — chờ ND.** Việc kế tiếp: P05.

## 6. Nhật ký quyết định kỹ thuật (ADR)

*(Ghi khi triển khai — dự kiến ADR-001 stack, ADR-002 physics thuần TS độc lập, ADR-003 hoop state machine, ADR-004 fixed timestep + determinism, ADR-005 projection 2.5D, ADR-006 swipe→launch mapping, ADR-007 React↔Phaser bridge, ADR-008 Dexie schema + DataBackend, ADR-009 registry games 02–07, ADR-010 PWA autoUpdate.)*

## 7. Báo cáo kiểm thử

### UNIT TEST — nền tảng (vitest + fake-indexeddb) — 2026-12-13 — 14/14 PASS| Test ID | Nội dung | Kết quả | Bằng chứng |
|---|---|---|---|
| DB-TEST-01 | DB v1 mở với đủ 8 bảng | PASS | `npm test` exit 0 |
| DB-TEST-02 | Seed: player + settings + skin-classic + schemaVersion | PASS | player.level=1, coins=0 |
| DB-TEST-03 | CRUD walletTx + gameProgress | PASS | get/put đúng |
| DB-TEST-04 | Reopen DB (instance mới) không mất dữ liệu | PASS | name 'Hoàng' giữ nguyên |
| BK-TEST-01 | Backup đúng format + checksum khớp | PASS | verifyChecksum=true |
| BK-TEST-02 | canonicalJson bất biến thứ tự key (loại exportedAt) | PASS | 2 lần backup cùng checksum |
| BK-TEST-03 | Checksum phát hiện file bị sửa | PASS | tamper → false |
| BK-TEST-04 | Validate từ chối JSON sai/kind lạ/thiếu checksum | PASS | 3 case throw BackupValidationError |
| BK-TEST-05 | Restore round-trip giữ nguyên dữ liệu | PASS | name+coins+tx khớp |
| BK-TEST-06 | Restore lỗi validate không ghi nửa vời | PASS | dữ liệu nguyên vẹn |
| BK-TEST-07 | persistBackup ghi history + prune 10 | PASS | 13 lần → còn 10 |
| MIG-TEST-01 | Migration OK: backup trước + migrate sau | PASS | backup payload chứa dữ liệu TRƯỚC |
| MIG-TEST-02 | Migration lỗi → rollback + dữ liệu nguyên vẹn | PASS | version về 1, name giữ nguyên |
| MIG-TEST-03 | Nhiều migration chạy đúng thứ tự | PASS | v2 rồi v3, meta m2+m3 |

### E2E P02 (Playwright Chromium, 390×844, chạy trên BẢN LIVE) — 2026-12-13 — 15/15 PASS

| Test ID | Nội dung | Kết quả | Bằng chứng |
|---|---|---|---|
| P2-01 | Trang chính tải tại github.io | PASS | title "Mini Games Hub" |
| P2-02 | Player seed + hero | PASS | "Xin chào, Player 🏀" |
| P2-03 | Bottom nav 5 tab | PASS | count=5 |
| P2-04 | Điều hướng 5 tab (chạy trong P2-05..09) | PASS | không lỗi |
| P2-05 | Games: 1 active + 6 coming-soon (không nút giả) | PASS | active=1 disabled=6 |
| P2-06 | Basketball hub: 3 chế độ | PASS | modes=3 |
| P2-07 | Shop: classic owned duy nhất | PASS | ownedChips=1 |
| P2-08 | Theme dark real-time | PASS | data-theme=dark |
| P2-09 | i18n VI→EN real-time | PASS | nav "Home" |
| P2-10 | Settings bền qua reload (EN + dark) | PASS | Home/dark |
| P2-11 | Service Worker active | PASS | reg.active |
| P2-12 | IndexedDB tạo (Dexie v1 = internal 10) | PASS | version=10 |
| P2-13 | Manifest hợp lệ (4 icons, standalone) | PASS | JSON manifest |
| P2-14 | Offline: app render từ SW cache | PASS | setOffline → nav=5 |
| P2-15 | overscroll-behavior none (chặn pull-to-refresh) | PASS | computedStyle = none |
| P2-16 | 0 console error | PASS | listener rỗng |

Script: `scripts/pw-phase2.cjs` (BASE_URL tùy chọn — local preview hoặc live).

### UNIT TEST — P03 platform (vitest + fake-indexeddb) — 2026-12-13 — 17/17 PASS (tổng 31/31)

| Test ID | Nội dung | Kết quả | Bằng chứng |
|---|---|---|---|
| WALLET-01 | earnCoins idempotent theo refId | PASS | 2 lần +10 → tx id `earn:r1` duy nhất |
| WALLET-02 | spendCoins đủ số dư | PASS | 45-30=15 |
| WALLET-03 | spendCoins thiếu tiền → WalletError INSUFFICIENT_FUNDS | PASS | reject đúng class |
| WALLET-04 | earnCoins INVALID_AMOUNT (0/NaN/Infinity) | PASS | 3 case throw |
| WALLET-05 | getBalance khớp tổng earn-spend | PASS | 100-30=70 |
| ACH-01 | Unlock lần đầu + thưởng xu 1 lần (10+15) | PASS | coins=25, 2 unlock |
| ACH-02 | Re-evaluate không cộng thưởng lại | PASS | coins giữ 25 |
| ACH-03 | Metric coinsEarned từ tổng walletTx earn | PASS | rich-kid tiến độ 10/500 |
| ACH-04 | Bảng achievements chỉ lưu record unlocked | PASS | count=3 |
| PROG-01 | saveProgress/loadProgress round-trip | PASS | stars/bestScore khớp |
| PROG-02 | mergeProgress starsMax (không hạ sao) | PASS | stars giữ 3 |
| PROG-03 | mergeProgress scoreMax | PASS | bestScore giữ 250 |
| SESS-01 | endSession: stats+coins+xp tích hợp | PASS | coins 45+45=90 |
| SESS-02 | endSession idempotent replay (coins +1 lần) | PASS | 30+45=75 |
| SESS-03 | Campaign stars merge + mở màn kế | PASS | highestUnlocked=4 |
| SESS-04 | Thành tích trong session thưởng đúng | PASS | balance=55 |
| SESS-05 | XP→level-up (250xp → Lv2, dư 50) | PASS | level=2 |

### E2E P03 (Playwright Chromium, 390×844, chạy trên BẢN LIVE) — 2026-12-13 — 12/12 PASS

| Test ID | Nội dung | Kết quả | Bằng chứng |
|---|---|---|---|
| P3-01 | Debug bridge `window.__mgh` sẵn sàng | PASS | typeof endSession = function |
| P3-02 | Trạng thái đầu: coins = 0 | PASS | coins=0 |
| P3-03 | startSession→endSession: +45 xu, unlock 3 thành tích, level-up | PASS | ach=[first-shot,first-made,first-game], Lv2 |
| P3-04 | Home liên kết: coins 90 + Cấp độ 2 | PASS | "Xin chào, Player 🏀" + 🪙90 |
| P3-05 | Rewards: balance 90 + 4 giao dịch | PASS | balance=90, tx=4 |
| P3-06 | Achievements: 3 unlocked hiển thị | PASS | chip-good=3 |
| P3-07 | Profile stats liên kết (1 lượt/1m/12 ném/5 trúng) | PASS | [1, 1m, 12, 5] |
| P3-08 | Idempotency replay: +6 xu đúng 1 lần | PASS | balance=96, lần 2 alreadyDone |
| P3-09 | Persist sau reload: coins 96 + Lv2 + xp 55/400 | PASS | hero + bridge |
| P3-10 | Progress save/load qua bridge | PASS | stars=3, bestScore=250 |
| P3-11 | Games 02–07 vẫn coming-soon | PASS | disabled=6 |
| P3-12 | 0 console error | PASS | listener rỗng |

Script: `scripts/pw-phase3.cjs` (BASE_URL tùy chọn — local preview 4188 hoặc live). Regression: P02 suite 15/15 PASS sau thay đổi P03.

**Tổng cộng: Unit 31/31 · E2E 27/27 (P02 15 + P03 12) — tất cả chạy trên production URL sau deploy #3.**

### UNIT + LAB — P04 basketball (vitest + fake-indexeddb + jsdom) — 2026-12-13 — 27/27 PASS (tổng 58/58)

| Nhóm | Test | Kết quả |
|---|---|---|
| INTEG-01..03 | determinism · gravity g*dt · hội tụ giữa các dt | 3/3 PASS |
| PROJ-01..03 | scale theo z · x đơn điệu · y đơn điệu | 3/3 PASS |
| HOOP-01..10 | made chuẩn · swish strict · miss ngắn · strong/bảng · rim-only miss · lateral · idempotent · determinism · luôn 1 kết quả · apex | 10/10 PASS |
| SWIPE-01..05 | vector đúng · vuốt xuống bỏ qua · tap bỏ qua · cancel · onAim | 5/5 PASS |
| LAB (6) | calibration band · canonical SWISH · determinism · rim-only 0 điểm · phân bố fine-scan · lateral vô swish | 6/6 PASS |

### E2E P04 (Playwright + CDP REAL-TOUCH, 390×844, LIVE) — 2026-12-13 — 6/6 PASS

| Test ID | Nội dung | Kết quả | Bằng chứng |
|---|---|---|---|
| P4-01 | Endless chơi được; 2 mode còn khóa P06 | PASS | tile-active=1, chip "Mở ở P06"×2 |
| P4-02 | Canvas Phaser render + HUD | PASS | score=0 |
| P4-03 | **CDP real-touch vuốt chuẩn → ghi điểm physics thật** | PASS | score=2, shots=1, made=1 |
| P4-04 | Ném yếu → không điểm | PASS | score giữ nguyên, shots=2 |
| P4-05 | Nav lặp 3 lần — destroy sạch | PASS | canvas mỗi lần 1, 0 lỗi |
| P4-06 | 0 console error | PASS | listener rỗng |

## 8. Nhật ký triển khai GitHub

**Repository:** https://github.com/huyhoanghp/mini-games-hub (PUBLIC — ND duyệt LOG #002)
**Branch:** `main` · **Workflow:** `.github/workflows/deploy.yml` (push main + manual; permissions tối thiểu)
**GitHub Pages:** build_type=workflow, HTTPS enforced — **https://huyhoanghp.github.io/mini-games-hub/**

### Deploy #1 — 2026-12-13 (P02)

| Hạng mục | Giá trị |
|---|---|
| Commit | `feat(P02): app foundation - React 19 + Vite 8 + Dexie + PWA autoUpdate, 12 trang shell, i18n VI/EN, backup/restore, deploy pipeline` |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49089077307 — ✓ (build 23s + deploy 11s) |
| URL | https://huyhoanghp.github.io/mini-games-hub/ — HTTP 200 |
| Assets | manifest ✓ sw.js ✓ icon-192/512 ✓ offline.html ✓ favicon ✓ (đều 200) |
| Secret scan trước push | ✓ sạch (match duy nhất = dòng mô tả quy tắc trong Profile_ND.md — đã exclude khỏi repo) |
| Live E2E | 14/14 PASS trên production URL |
| Rollback | `git revert` + re-push, hoặc re-run workflow commit cũ |

### Deploy #2 — 2026-12-13 (P02.1 — fix pull-to-reply theo phản hồi ND, v0.2.1)

| Hạng mục | Giá trị |
|---|---|
| Commit | `348ca28` — fix(P02): chặn pull-to-refresh PWA (overscroll-behavior none) — phản hồi ND |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49090286947 — ✓ |
| URL | HTTP 200 · bundle `index-DX2_xuH3.js` |
| Live E2E | 15/15 PASS (thêm P2-15 overscroll none) |

### Deploy #3 — 2026-12-13 (P03 — Shared Game Platform, v0.3.0)

| Hạng mục | Giá trị |
|---|---|
| Commit | `eb0bbfd` — feat(P03): shared game platform - event bus + session lifecycle + achievement engine + progress + debug bridge - unit 31/31, E2E 12/12 |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49091136736 — ✓ |
| URL | HTTP 200 — https://huyhoanghp.github.io/mini-games-hub/ |
| Live E2E | P03 12/12 PASS + regression P02 15/15 PASS |
| Secret scan trước push | ✓ sạch |

### Deploy #4 — 2026-12-13 (P03.1 — thông báo cập nhật phiên bản mới theo phản hồi ND, v0.3.1)

| Hạng mục | Giá trị |
|---|---|
| Commit | `a659253` — feat(P03.1): thông báo cập nhật phiên bản mới - banner 'Cập nhật ngay' + SW prompt mode (SKIP_WAITING) |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49092061415 — ✓ |
| URL | HTTP 200 · bundle `index-CVyUtJXh.js` |
| Live E2E | P03 14/14 PASS + regression P02 15/15 PASS |
| Secret scan trước push | ✓ sạch |

### Deploy #5 — 2026-12-13 (P04 — Basketball core, v0.4.0)

| Hạng mục | Giá trị |
|---|---|
| Commit | `ca42531` — feat(P04): basketball core - pure TS physics (240Hz) + hoop state machine + swipe input + Phaser 4 scene + Gameplay Test Lab v1 |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49093505626 — ✓ |
| URL | HTTP 200 |
| Live E2E | P04 6/6 (CDP real-touch) + P03 14/14 + P02 15/15 PASS |
| Secret scan trước push | ✓ sạch |

### Deploy #6 — 2026-12-13 (Q01 — Visual redesign + vertical slice, v0.5.0)

| Hạng mục | Giá trị |
|---|---|
| Commit | `67d05e6` — feat(Q01): visual redesign + vertical slice (9 assets tự thiết kế, net verlet 8×5, audio WebAudio synth, camera 3 mốc, pause overlay, fps bridge, full-width tablet) |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49099670987 — ✓ |
| URL | HTTP 200 |
| Live E2E | P04 8/8 (gồm FPS 60 + pause) + P03 14/14 + P02 15/15 PASS = **37/37** |
| Bằng chứng | 15 ảnh `after-q01` (preview) + 15 ảnh `after-q01-live` (production) |
| Secret scan trước push | ✓ sạch |

### Deploy #7 — 2026-12-13 (Q01.1 — Pass-through hoop fix, v0.5.1)

| Hạng mục | Giá trị |
|---|---|
| Commit | `ff2a1b8` — fix(Q01.1): pass-through hoop (state machine mới, net 3D, plane data, T01–T10) |
| Run | https://github.com/huyhoanghp/mini-games-hub/actions/runs/49102445603 — ✓ |
| URL | HTTP 200 |
| Live E2E | P04 8/8 + P03 14/14 + P02 15/15 = **37/37** |
| Bằng chứng | Filmstrip swish/rim-make + TEST_REPORT.md + 15 ảnh after-pass-through |
| Secret scan trước push | ✓ sạch |

### Bảng tổng hợp Version ↔ Phase ↔ Deploy ↔ Commit

| Version | Phase | Deploy # | Ngày | Xác minh live |
|---|---|---|---|---|
| 0.2.0 | P02 | #1 | 2026-12-13 | E2E 14/14 + 6/6 asset 200 |
| 0.2.1 | P02.1 (fix pull-to-refresh) | #2 | 2026-12-13 | E2E 15/15 — bundle DX2_xuH3 |
| 0.3.0 | P03 (Shared Game Platform) | #3 | 2026-12-13 | Unit 31/31 + E2E 27/27 live — commit eb0bbfd |
| 0.3.1 | P03.1 (thông báo cập nhật phiên bản mới) | #4 | 2026-12-13 | E2E live 14/14 + 15/15 — bundle CVyUtJXh |
| 0.4.0 | P04 (Basketball core + Test Lab) | #5 | 2026-12-13 | Unit 58/58 + E2E live 35/35 — commit ca42531 |
| 0.5.0 | Q01 (Visual redesign + vertical slice) | #6 | 2026-12-13 | Unit 58/58 + E2E live 37/37 — commit 67d05e6 |
| 0.5.1 | Q01.1 (Pass-through hoop fix) | #7 | 2026-12-13 | Unit 70/70 + E2E live 37/37 — commit ff2a1b8 |

## 9. Known Issues

| ID | Mô tả | Mức độ | Trạng thái |
|---|---|---|---|
| KI-001 | TS 7.0.2 chưa tương thích typescript-eslint → dùng 5.9.x | Info | OPEN (đã có phương án) |
| KI-002 | Nghiệm thu cảm ứng + âm thanh cuối cùng cần thiết bị thật của ND (mobile-first) | Medium | OPEN — cổng nghiệm thu từng phase gameplay |
| KI-003 | 3 warning ESLint react-refresh (Toast/Confirm/i18n) — chỉ ảnh hưởng Fast Refresh dev, không ảnh hưởng production | Info | OPEN (chấp nhận) |
| KI-004 | Bóng spawn đè lưới rổ (phát hiện audit Q00) | Medium | **FIXED trong Q01** — ppmY tách hệ số dọc, bóng idle dưới lưới (ảnh after-q01) |
| KI-005 | Tablet ngang/desktop bị ép cột 560px (phát hiện audit Q00) | Medium | **FIXED trong Q01** — .page:has(.gamepage) max-width 1080px @≥900px |
| KI-006 | Emoji 🪙 lỗi font (hiện □) trên một số máy Windows | Low | OPEN — thay bằng icon tự vẽ trong Q02 |

## 10. Working Checkpoint

- **Phase hiện tại:** **Q01.1 Pass-through hoop fix XONG — deploy #7 live v0.5.1 (commit ff2a1b8)** — TESTED, chờ ND chơi thử → ACCEPTED. Tiếp theo: Q02 game feel (chạm-bóng-cầm-vuốt-thả theo D-22, hướng vuốt quyết định hướng bóng, computeLaunch v2 + recalibrate lab + canonical E2E).
- **Đã xong (giữ nguyên):** P01–P04 nền kỹ thuật; Q00 audit; Q01 render/audio/pause/asset pipeline; Q01.1 pass-through (state machine 6 trạng thái, net 2.5D, plane data, T01–T10 — unit 70/70).
- **Kế hoạch:** Q02 game feel/input → Q03 3 chế độ + 20 màn + result/rewards → Q04 audio/FX/shop/skins hoàn thiện → Q05 final QA → Q06 release. Chi tiết: audit §8.
- **Lỗi tồn tại:** KI-001, KI-002, KI-003, KI-006 (đã fix KI-004, KI-005 trong Q01).
- **Quyết định chờ ND:** nghiệm thu Q01.1 (filmstrip + chơi thử production) → duyệt Q02.

## 11. Lịch sử phiên bản

| Version | Ngày | Thay đổi |
|---|---|---|
| 0.1.0 | 2026-12-13 | Khởi tạo log; P01 khảo sát + kế hoạch — APPROVED |
| 0.2.0 | 2026-12-13 | P02: foundation + PWA + deploy #1 — chờ nghiệm thu |
| 0.2.1 | 2026-12-13 | P02.1: chặn pull-to-refresh theo phản hồi ND — deploy #2 |
| 0.3.0 | 2026-12-13 | P03: Shared Game Platform (bus + session + achievements + progress + bridge) — deploy #3, chờ nghiệm thu |
| 0.3.1 | 2026-12-13 | P03.1: thông báo cập nhật phiên bản mới (banner + Cập nhật ngay, SW prompt) — deploy #4, chờ ND kiểm tra máy thật |
| 0.4.0 | 2026-12-13 | P04: Basketball core — physics thuần + hoop machine + swipe + Test Lab v1 — deploy #5, chờ nghiệm thu |
| 0.5.0 | 2026-12-13 | Q01: Visual redesign + vertical slice — arena render tự thiết kế, net verlet, audio synth, pause, full-width tablet — deploy #6, chờ nghiệm thu |
| 0.5.1 | 2026-12-13 | Q01.1: Pass-through hoop fix — state machine mới (không freeze), net 2.5D + occlusion 2 mesh, plane data, lab T01–T10 — deploy #7, chờ nghiệm thu |
