# TEST REPORT — Q01.1 Pass-through hoop (v0.5.1)

**Commit deploy:** `ff2a1b8` · Deploy #7 run 49102445603 ✓ · Production: https://huyhoanghp.github.io/mini-games-hub/
**Ngày:** 2026-12-13 · **Phạm vi:** bóng xuyên rổ — net physics — depth — timing (chỉ đạo ND)

---

## 1. Nguyên nhân lỗi trước khi sửa (audit §3)

| Issue | Nguyên nhân gốc | Hậu quả quan sát |
|---|---|---|
| A — Ball freeze | `finishShot()` đặt `state='resetting'`; `update()` chỉ chạy physics khi `state==='flying'`; `delayedCall(760)` teleport về launchOrigin | Bóng đứng yên tại rổ 760ms rồi biến mất — không có cảm giác xuyên qua |
| B — Net 2D | Lưới verlet screen-space; tương tác theo khoảng cách với bóng chiếu + heuristic `vel.y*0.12` | Lưới rung tại tọa độ cố định, không theo hướng/lực bóng |
| C — Depth | `netGfx` depth 3.1 phủ trên ball 2.5 và rim-front 3.0 | Lưới luôn che bóng, vành bị lưới đè |
| D — Thiếu dữ liệu | `ShotResolution` chỉ có outcome/contacts/reason | Hiệu ứng không có vị trí/vel/thời điểm cắt plane vành |

## 2. File thay đổi

| File | Nội dung |
|---|---|
| `src/games/basketball/physics/hoop.ts` | `ShotPlaneData` + nội suy giao plane (t = prev→curr), `stepCount*dt` cho thời điểm, `offsetRatio`, `sideX` |
| `src/games/basketball/scenes/GameplayScene.ts` | State machine 6 trạng thái; net 2.5D world-space (8×5, links dọc/chéo/ngang, spring+gravity+damping, collision mặt cầu + drag); 2 mesh back/front theo z; settle fade; FX giảm; quality auto (<45fps → giảm) |
| `src/games/basketball/audio/sfx.ts` | `netExit`, `crowd` |
| `src/games/basketball/physics/{types,integrator,collisions,projection,simulation}.ts` | **KHÔNG đổi** (physics bất biến) |
| `testlab/basketball.pass-through.test.ts` | T01–T10 + 2 bất invariant (mới) |
| `scripts/pw-phase4.cjs` | P4-04 chờ 2300ms (nhịp settle thật) |
| `scripts/pw-capture-pass.cjs`, `scripts/make-filmstrip.cjs` | Bằng chứng frame sequence (mới) |

## 3. State machine mới

```
READY ──swipe──▶ FLYING ──plane crossing──▶ SCORED ──y<rim−0.5──▶ FALLING ──bounce/chậm──▶ SETTLING ──fade──▶ READY
   ▲                │                                                         
   └────────────────┴── miss → FALLING ngay (không có hiệu ứng net)          
```

- `FLYING`: sim 240Hz + `ShotResolver.onStep` + `checkMiss`.
- `SCORED`: **resolver đã consumed — không cộng điểm lần 2**; bóng tiếp tục bay qua chiều sâu lưới; sfx `net` lúc vào miệng, `netExit` lúc thoát đáy.
- `FALLING`: collisions bình thường (nảy sàn có squash + bounce sound); settle khi 2 bounce / chậm / 4.5s.
- `SETTLING`: fade 240ms tại chỗ → đặt lại origin + fade-in 180ms — không teleport nhìn thấy được.

## 4. Mô phỏng lưới

- 40 điểm `{x,y,z}` world-space; row0 ghim ellipse vành (r=0.2286m); 4 tầng dưới bán kính ×(1−0.1r), cách dọc 0.105m.
- Verlet: gravity −6.5 m/s², damping 0.962, 3 iterations (2 khi low-quality).
- Constraints: dọc + chéo 2 chiều + ngang (r≥1); rest = khoảng cách init ×0.94.
- Tương tác bóng (one-way, không đổi quỹ đạo vật lý): dist<ballR+0.03 → push-out ×0.85; dist<2.4×ballR → drag theo `simVel`×1.4dt.
- Render: project từng điểm; strand có z-trung điểm > z-bóng → `net-back` (alpha 0.6), ngược lại `net-front` (alpha 0.9) — bóng giữa 2 mesh khi xuyên; lưới che bóng khi bóng ở sau.

## 5. Kết quả 10 test case (lab, physics thật 240Hz)

| Case | Tình huống | Kết quả | Trạng thái |
|---|---|---|---|
| T01 | Swish chính giữa | plane point y=3.05±1e-6, radial < madeRadius, vel.y<0, offsetRatio 0.03, contacts=false | ✅ PASS |
| T02 | Lệch trái vẫn lọt | plane.point.x < −0.04, sideX=−1, offsetRatio >0.1 | ✅ PASS |
| T03 | Lệch phải vẫn lọt | plane.point.x > +0.04, sideX=1 | ✅ PASS |
| T04 | Chạm vành rồi vào | contacts.rim=true + plane đầy đủ | ✅ PASS |
| T05 | Chạm bảng rồi vào | contacts.board=true + plane | ✅ PASS |
| T06 | Chạm vành bật ra | miss + rim=true + **plane undefined** (không net) | ✅ PASS |
| T07 | Bay quá lệch (4.2 m/s) | miss, không rim, không plane | ✅ PASS |
| T08 | Tốc độ cao (10.5 m/s) | trajectory finite toàn bộ, outcome hợp lệ | ✅ PASS |
| T09 | Lọt sau va chạm | mọi made/swish có contacts đều có plane | ✅ PASS |
| T10 | Ném liên tiếp | resolveCount=1; onStep sau resolve → null; shotId khác nhau | ✅ PASS |
| INV-1 | Mọi cú lọt có plane đúng chuẩn | 12+ cú kiểm | ✅ PASS |
| INV-2 | Mọi miss KHÔNG plane | 30 cú kiểm | ✅ PASS |

Unit + lab toàn dự án: **70/70 PASS** (58 cũ KHÔNG ĐỔI — physics bất biến).

## 6. Bằng chứng hình ảnh (tiêu chí §10)

- `docs/pass-through-frames/swish-filmstrip.jpeg` — **PERFECT SWISH +3**: tiếp cận → miệng rổ → lưới mở ôm bóng → kéo xuống → thoát đáy → bật lại → PERFECT đồng bộ.
- `docs/pass-through-frames/rim-make-filmstrip.jpeg` — **MADE +2 sau chạm vành**: collision vành (spark + shake) → xuyên lưới lệch → thoát → rơi → nằm → lưới hồi phục.
- Frame đầy đủ: `docs/pass-through-frames/swish-1/` (18 frame), `rim-make-3/` (18 frame) — chụp 115ms/frame bằng CDP real-touch.
- Đối chiếu 8 tiêu chí §10: ✅ 8/8 (không có trường hợp cấm: không dừng giữa vành, không đứng chờ, không biến mất, lưới luôn biến dạng theo bóng, không rung trước chạm, không reset đột ngột).

## 7. Regression

| Suite | Local | Live (production) |
|---|---|---|
| Unit + lab | 70/70 | — |
| P04 E2E (CDP real-touch) | 8/8 | **8/8** |
| P03 platform | 14/14 | **14/14** |
| P02 foundation/offline | 15/15 | **15/15** |
| FPS (P4-07) | 60 | — |

## 8. Mobile portrait + tablet

Ảnh production v0.5.1: `docs/audit-screenshots/after-pass-through/` — phone ×11 (390×844), tablet dọc/ngang, desktop ×2. Gameplay idle/flight/before sau cú ném đều đúng khung; tablet ngang full-width (không ép cột).

## 9. Performance

- Net 40 điểm + ~150 links, 2 Graphics redraw/frame — FPS 60 (P4-07).
- Auto quality: FPS trung bình <45 trong 2s → tắt trail, giảm particles 50%, net 2 iterations.
- Tài nguyên: particle/t trail destroy đúng lifetime; net tái dùng Graphics (clear+redraw), không tạo GameObject mới mỗi frame (trừ trail ghosts có ttl).

## 10. Kết luận

Tất cả tiêu chí §10–§11 đạt bằng bằng chứng production; không tuyên bố hoàn thành dựa trên build/test đơn thuần. Âm thanh cần thiết bị thật kiểm lần cuối (KI-002).
