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
| P01 | Project Audit & Architecture | IN PROGRESS | Báo cáo khảo sát + kiến trúc + kế hoạch — chờ duyệt |
| P02 | App Foundation & PWA | NOT STARTED | — |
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

## 6. Nhật ký quyết định kỹ thuật (ADR)

*(Ghi khi triển khai — dự kiến ADR-001 stack, ADR-002 physics thuần TS độc lập, ADR-003 hoop state machine, ADR-004 fixed timestep + determinism, ADR-005 projection 2.5D, ADR-006 swipe→launch mapping, ADR-007 React↔Phaser bridge, ADR-008 Dexie schema + DataBackend, ADR-009 registry games 02–07, ADR-010 PWA autoUpdate.)*

## 7. Báo cáo kiểm thử

*(Chưa có — P02 bắt đầu.)*

## 8. Nhật ký triển khai GitHub

*(Chưa có — tạo repo sau khi ND duyệt P01.)*

## 9. Known Issues

| ID | Mô tả | Mức độ | Trạng thái |
|---|---|---|---|
| KI-001 | TS 7.0.2 chưa tương thích typescript-eslint → dùng 5.9.x | Info | OPEN (đã có phương án) |
| KI-002 | Nghiệm thu cảm ứng cuối cùng cần thiết bị thật của ND (mobile-first) | Medium | OPEN — cổng nghiệm thu từng phase gameplay |

## 10. Working Checkpoint

- **Phase hiện tại:** P01 — đã trình kế hoạch, chờ ND duyệt.
- **Đã xong:** khảo sát môi trường; xác minh dependency; tạo `chat_mini_games.md`; kế hoạch 10 phase + kiến trúc + rủi ro + kế hoạch kiểm thử.
- **Đang làm:** không (dừng theo quy trình).
- **Chưa làm:** toàn bộ P02–P10 (chưa scaffold, chưa tạo repo).
- **Quyết định chờ ND:** ① Duyệt kiến trúc + kế hoạch 10 phase ② Repo `mini-games-hub` public ③ (tùy chọn) điều chỉnh bất kỳ mục nào trước khi scaffold.

## 11. Lịch sử phiên bản

| Version | Ngày | Thay đổi |
|---|---|---|
| 0.1.0 | 2026-12-13 | Khởi tạo log; P01 khảo sát + kế hoạch — chờ duyệt |
