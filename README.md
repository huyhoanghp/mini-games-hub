# 🎮 Mini Games Hub

Bộ sưu tập **7 mini games arcade** dạng PWA — ưu tiên điện thoại, chơi offline,
cài lên màn hình chính. **Game 01 — Basketball** đang được xây dựng đầy đủ
(vật lý thật 2.5D, 3 chế độ chơi, 20+ màn).

- **Web:** https://huyhoanghp.github.io/mini-games-hub/
- **Cài Android (Chrome):** menu → *Thêm vào màn hình chính / Cài đặt ứng dụng*
- **Cài iPhone (Safari):** Chia sẻ → *Thêm vào Màn hình chính*
- Nhật ký dự án: [chat_mini_games.md](./chat_mini_games.md) · Đặc tả gốc: [Mini_games_Prompt.md](./Mini_games_Prompt.md)

## Tiến độ

**Production:** v0.5.1 · commit `ff2a1b8` · deploy #7 (xem [chat_mini_games.md](./chat_mini_games.md) §8)

### Track chất lượng Q00–Q06 (chỉ đạo ND 2026-12-13 — xem [docs/QUALITY_AUDIT.md](./docs/QUALITY_AUDIT.md))

| Phase | Hạng mục | Trạng thái |
|---|---|---|
| Q00 | Quality audit + kế hoạch nâng cấp | ✅ ACCEPTED |
| Q01 | Visual redesign + vertical slice | 🟡 TESTED — deploy #6, chờ ND nghiệm thu |
| Q02 | Game feel & input (chạm bóng, hướng vuốt) | ⏳ chờ duyệt Q01 |
| Q03 | 3 chế độ chơi + 20 màn + result/rewards | ⏳ |
| Q04 | Audio, FX & shop/skins | ⏳ (synth engine đã có từ Q01) |
| Q05 | Final QA (perf/offline/regression) | ⏳ |
| Q06 | Release + evidence pack | ⏳ |

### Phase gốc đã hoàn thành

| Phase | Hạng mục | Trạng thái |
|---|---|---|
| P01 | Audit & kiến trúc | ✅ ACCEPTED |
| P02 | App Foundation & PWA | ✅ ACCEPTED (v0.2.1) |
| P03/P03.1 | Shared Platform + update banner | ✅ ACCEPTED (v0.3.1) |
| P04 | Basketball physics core + Test Lab | 🟡 TESTING — đang nâng cấp theo track Q |
| P05–P10 | Hợp nhất vào track Q01–Q06 | — |

> Trung thực: các trang chưa phát triển hiển thị rõ trạng thái "Mở ở Phase X" —
> không có nút giả hay gameplay giả.

## 🛠️ Phát triển

```bash
npm install       # cài dependencies
npm run dev       # dev server (http://localhost:5173/mini-games-hub/)
npm test          # unit test (vitest)
npm run lint      # ESLint
npm run build     # build production (dist/)
npm run icons     # sinh lại icon PWA
node scripts/pw-phase2.cjs   # E2E (cần preview server port 4188 hoặc BASE_URL)
```

## 📁 Cấu trúc

```
src/
├── app/          # React shell: router, 12 trang, Toast/Confirm/BottomNav
├── db/           # Dexie schema v1 + migration + backup/restore (SHA-256)
├── platform/     # dùng chung 7 games: wallet, achievements, profile, skins, settings
├── games/        # registry 7 games (basketball active, 02–07 coming-soon)
├── i18n/         # VI/EN tập trung
└── styles/       # design tokens sáng/tối
scripts/          # E2E Playwright + icon generator
docs/             # tài liệu bàn giao (P10)
```

## 🔐 Dữ liệu & quyền riêng tư

- **Local-first:** toàn bộ dữ liệu chơi lưu IndexedDB trên thiết bị.
- Backup/Restore ra file JSON có checksum SHA-256 (Cài đặt → Dữ liệu).
- Không gửi dữ liệu lên bất kỳ máy chủ nào. Không phụ thuộc CDN để chạy game.
