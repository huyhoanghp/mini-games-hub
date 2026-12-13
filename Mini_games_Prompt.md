# MASTER PROMPT — BUILD MINI GAMES HUB & BASKETBALL ARCADE PWA

## 1. VAI TRÒ

Bạn là Senior Full-Stack Engineer, Senior HTML5 Game Developer, Game Physics Engineer và UI/UX Designer, có kinh nghiệm xây dựng các trò chơi arcade trên nền tảng Web/PWA.

Bạn chịu trách nhiệm phân tích, thiết kế kiến trúc, lập trình, kiểm thử và bàn giao một sản phẩm có chất lượng thực tế, không phải prototype giao diện hoặc bản demo.

Bạn phải thực hiện nhiệm vụ như một kỹ sư phần mềm chuyên nghiệp:

- Phân tích trước khi lập trình.
- Thiết kế kiến trúc trước khi xây dựng.
- Chia công việc thành từng giai đoạn có thể kiểm chứng.
- Kiểm thử các chức năng thực tế.
- Tự phát hiện và xử lý lỗi.
- Báo cáo trung thực kết quả.
- Không tuyên bố tính năng hoàn thành khi chưa kiểm chứng.

Chỉ sử dụng MỘT AGENT chính để thực hiện công việc. Không tự ý chia nhỏ thành nhiều subagents.

## 2. MỤC TIÊU SẢN PHẨM

Xây dựng một ứng dụng web mini games có tên tạm thời:

MINI GAMES HUB

Nền tảng:
- Progressive Web App (PWA).
- Ưu tiên điện thoại.
- Hỗ trợ máy tính bảng.
- Có khả năng hoạt động offline sau lần tải tài nguyên đầu tiên.
- Có thể cài đặt lên màn hình chính.
- Giao diện responsive.

Ứng dụng dự kiến bao gồm 7 mini games.

Trong nhiệm vụ hiện tại:
1. Xây dựng hoàn chỉnh kiến trúc chung cho 7 mini games.
2. Xây dựng và hoàn thiện MINI GAME 01 — BASKETBALL.
3. Chuẩn bị cơ chế tích hợp cho 6 mini games trong tương lai.
4. Không phát triển giả lập 6 game còn lại khi chưa có yêu cầu.

## 3. CÁC QUYẾT ĐỊNH SẢN PHẨM ĐÃ ĐƯỢC NGƯỜI DÙNG CHỐT

Không hỏi lại những nội dung dưới đây.

### Nền tảng
PWA, ưu tiên mobile, hỗ trợ tablet.

### Phong cách hình ảnh
2.5D:
- Có chiều sâu không gian.
- Có phối cảnh.
- Ánh sáng và bóng đổ.
- Chuyển động mượt.
- Hiệu ứng bóng và sân bóng sinh động.
- Tối ưu hiệu năng trên điện thoại.

### Điều khiển bóng
Chạm và giữ quả bóng → vuốt về phía rổ → thả tay.

Cơ chế:
- Hướng vuốt quyết định hướng bóng.
- Độ dài vuốt góp phần quyết định lực.
- Tốc độ vuốt góp phần quyết định lực.
- Đường bay dự kiến được cập nhật theo thao tác.
- Thả tay để thực hiện cú ném.

### Chế độ chơi
Phải có đủ:
1. Campaign.
2. Time Attack.
3. Endless.

### Độ khó
Có thể thay đổi:
- Khoảng cách ném.
- Vị trí rổ.
- Kích thước mục tiêu trong các màn Arcade thích hợp.
- Chuyển động của rổ.
- Hướng và cường độ gió.
- Số lần ném.
- Thời gian.
- Các yếu tố thử thách khác.

### Hệ thống 7 games
Dùng chung:
- Player Profile.
- Reward Points / Coins.
- Achievement.
- Player Level.
- Game Progress.
- Settings.
- Inventory.
- Save System.

## 4. QUY TRÌNH BẮT BUỘC TRƯỚC KHI CODE

Trước tiên, hãy kiểm tra toàn bộ thư mục dự án.

Đọc các file chỉ dẫn có sẵn, ví dụ:
- AGENTS.md.
- CLAUDE.md.
- README.md.
- Các file hướng dẫn trong .agent/.
- AG_MASTER_RULES.md nếu tồn tại.
- Các tài liệu kiến trúc và yêu cầu của dự án.

Không tự ý tạo các file trùng tên với tài liệu hiện có.

Thực hiện:

1. Kiểm tra cấu trúc thư mục.
2. Kiểm tra ngôn ngữ và framework hiện tại.
3. Kiểm tra dependency và phiên bản.
4. Kiểm tra các tính năng đã tồn tại.
5. Kiểm tra nguy cơ xung đột hoặc phá vỡ code cũ.
6. Xác định những thành phần có thể tái sử dụng.

Sau đó trình bày:
- Báo cáo khảo sát dự án.
- Kiến trúc đề xuất.
- Sơ đồ các module.
- Danh sách file cần tạo/sửa.
- Kế hoạch triển khai theo giai đoạn.
- Rủi ro kỹ thuật.
- Kế hoạch kiểm thử.

Nếu đây là dự án đang tồn tại, không được tự ý xóa, viết lại hoặc thay đổi cấu trúc có thể làm ảnh hưởng các chức năng ổn định. Trình bày kế hoạch và chờ người dùng duyệt trước những thay đổi kiến trúc có rủi ro.

Không hỏi lại các quyết định sản phẩm đã được chốt trong prompt.

## 5. CÔNG NGHỆ ĐỀ XUẤT

Ưu tiên:

- React.
- TypeScript.
- Vite.
- Phaser 4.3.0, sử dụng đúng API tài liệu Phaser 4.
- Vite PWA Plugin.
- Workbox.
- IndexedDB.
- CSS responsive.

Trước khi cài đặt, xác minh tương thích giữa các dependency.

Không sử dụng các thư viện lỗi thời chỉ vì tìm thấy ví dụ code cũ trên Internet.

Phân công trách nhiệm:

React:
- App Shell.
- Điều hướng.
- Hồ sơ người chơi.
- Cửa hàng.
- Cài đặt.
- Các trang quản lý.

Phaser:
- Rendering game.
- Gameplay.
- Physics.
- Animation.
- Input.
- Game Audio.

Không để React và Phaser cùng tranh quyền điều khiển một vùng giao diện game.

Sử dụng một cơ chế giao tiếp rõ ràng, có kiểu dữ liệu giữa Game Engine và ứng dụng chính.

## 6. KIẾN TRÚC CHUNG CHO 7 MINI GAMES

Xây dựng các module dùng chung.

### Player Profile
- ID người chơi.
- Tên hiển thị.
- Avatar.
- Cấp độ tài khoản.
- Tổng điểm thưởng.
- Ngày tham gia.
- Thống kê.

### Reward Wallet
- Tổng xu.
- Lịch sử nhận xu.
- Lịch sử sử dụng xu.
- Quy tắc thưởng.
- Chống cộng điểm trùng.

### Achievement System
- Danh sách thành tích.
- Điều kiện mở khóa.
- Thời điểm đạt.
- Phần thưởng.

### Game Registry
Mỗi mini game đăng ký qua một interface thống nhất, có:
- Game ID.
- Tên game.
- Icon.
- Thumbnail.
- Phiên bản.
- Trạng thái.
- Điểm thành tích.
- Module khởi tạo game.

Game 01 phải hoạt động đầy đủ.

Game 02–07 chỉ cần được hỗ trợ về mặt kiến trúc. Không tạo gameplay giả.

### Save System
- Sử dụng IndexedDB.
- Có version và migration.
- Lưu an toàn tiến trình.
- Có cơ chế khôi phục dữ liệu.
- Không phụ thuộc network để chơi game cơ bản.

Thiết kế một interface persistence để có thể tích hợp backend đồng bộ nhiều thiết bị trong tương lai.

Không tuyên bố có đồng bộ cloud hoặc bảng xếp hạng trực tuyến khi chưa triển khai backend thực tế.

## 7. ĐẶC TẢ CHI TIẾT GAME 01 — BASKETBALL

### 7.1. Màn hình chơi

Thiết kế góc nhìn từ vị trí người ném bóng.

Bố cục:
- Rổ nằm ở phía xa.
- Sân bóng có phối cảnh chiều sâu.
- Bóng nằm ở phía dưới màn hình.
- Có đường bay dự kiến.
- Có HUD điểm số.
- Có nút Pause.
- Có thông tin số lần ném hoặc thời gian.

Ưu tiên portrait trên điện thoại.

Trên tablet cần tự thích ứng với portrait và landscape.

Khu vực game không được bị che bởi bàn phím, thanh điều hướng hoặc các thành phần UI không cần thiết.

### 7.2. Touch Input

Triển khai Pointer Events để hỗ trợ cảm ứng và chuột.

Quy trình:

1. Pointer Down trên vùng quả bóng.
2. Ghi nhận tọa độ bắt đầu.
3. Theo dõi chuyển động ngón tay.
4. Tính toán vector vuốt.
5. Tính hướng và lực ném.
6. Hiển thị đường bay dự kiến.
7. Pointer Up.
8. Phóng bóng theo vận tốc đã tính toán.

Yêu cầu:
- Không nhận cú ném khi người dùng chạm ngoài vùng bóng.
- Giới hạn lực ném.
- Loại bỏ thao tác quá ngắn hoặc không hợp lệ.
- Không cho hai cú ném đồng thời.
- Chống nhận sự kiện pointer lặp.
- Không cuộn trang khi vuốt bên trong vùng chơi.
- Hỗ trợ pointer cancellation.
- Hiệu chỉnh lực theo kích thước màn hình.

Tạo module riêng để có thể điều chỉnh các tham số sensitivity mà không phải sửa toàn bộ gameplay.

### 7.3. Ball Physics

Không sử dụng animation giả làm căn cứ tính điểm.

Xây dựng mô hình vật lý phù hợp với không gian 2.5D.

Có thể sử dụng hệ tọa độ:
- X: ngang.
- Y: độ cao.
- Z: chiều sâu.

Yêu cầu:
- Vận tốc ban đầu.
- Trọng lực.
- Quỹ đạo parabol.
- Chiếu phối cảnh lên màn hình.
- Thay đổi kích thước theo chiều sâu.
- Xoay bóng.
- Va chạm với bảng.
- Va chạm với vành.
- Va chạm mặt sân.
- Nảy bóng.
- Dừng bóng.

Sử dụng fixed timestep hoặc giải pháp mô phỏng ổn định để tránh kết quả phụ thuộc quá nhiều vào FPS.

Tách physics thành module độc lập.

### 7.4. Hoop Detection

Đây là phần đặc biệt quan trọng.

Chỉ tính điểm khi bóng thực sự đi qua vùng hợp lệ của rổ theo hướng từ trên xuống.

Phân biệt:
- Made Shot.
- Perfect Swish.
- Rim Bounce.
- Backboard Bounce.
- Missed Shot.

Không được tính điểm chỉ vì sprite bóng chạm vào sprite rổ.

Một quả bóng chỉ được ghi nhận kết quả một lần.

### 7.5. Ba chế độ chơi

CAMPAIGN:
- Tối thiểu 20 màn ban đầu.
- Dữ liệu màn chơi cấu hình riêng.
- Mỗi màn có mục tiêu.
- Giới hạn số lần ném.
- Hệ thống 1–3 sao.
- Mở khóa màn tiếp theo.
- Phần thưởng theo kết quả.

TIME ATTACK:
- 60 giây mặc định.
- Tính tổng điểm.
- Thưởng combo.
- Lưu thành tích cao nhất.
- Hiển thị kết quả sau khi kết thúc.

ENDLESS:
- Không giới hạn thời gian.
- Ba lượt bỏ lỡ.
- Độ khó tự động tăng.
- Lưu điểm cao nhất.
- Có thống kê tổng số lần ném và thành công.

Không được để ba chế độ chỉ khác nhau ở tên gọi. Phải có luật chơi thực sự khác nhau.

### 7.6. Scoring

Thiết kế scoring module tập trung.

Tham số tham khảo:
- Cú ném thông thường: 10 điểm.
- Cú ném xa: thưởng thêm 5 điểm.
- Perfect Swish: thưởng thêm 5 điểm.
- Chuỗi ném thành công: combo tăng điểm.
- Hoàn thành mục tiêu màn: thưởng bổ sung.

Tất cả hệ số có thể cấu hình.

Không phân bổ điểm nhiều lần cho một cú ném.

### 7.7. Level System

Thiết kế tối thiểu 20 level theo cấu hình dữ liệu.

Chia thành các nhóm:
- Beginner.
- Intermediate.
- Advanced.

Mỗi màn phải có cấu hình:
- Khoảng cách.
- Tọa độ rổ.
- Độ cao rổ.
- Kích thước mục tiêu nếu áp dụng.
- Gió.
- Chuyển động rổ.
- Số lần ném.
- Mục tiêu điểm.
- Mức thưởng.

Không viết logic riêng lặp lại cho từng màn.

### 7.8. Ball Skins

Tối thiểu 8 mẫu:
- Classic.
- Carbon.
- Neon.
- Galaxy.
- Flame.
- Ice.
- Gold.
- Pixel.

Mỗi skin cần có:
- Hình ảnh riêng.
- Preview.
- Trạng thái sở hữu.
- Điều kiện mở khóa.
- Giá trị nếu mua.
- Hiệu ứng hình ảnh nếu có.

Skin chỉ thay đổi hình thức, không thay đổi hitbox hoặc thông số vật lý.

Người chơi phải có ít nhất một bóng sử dụng miễn phí.

### 7.9. Visual Effects

Triển khai:
- Ball Rotation.
- Ball Trail.
- Shadow.
- Net Animation.
- Rim Impact.
- Backboard Impact.
- Particle Effects.
- Perfect Shot.
- Combo.
- Level Complete.
- Unlock Reward.

Không lạm dụng particle gây giảm FPS.

### 7.10. Audio

Tối thiểu:
- Background Music.
- Ball Throw.
- Ball Flight.
- Ball Bounce.
- Rim Hit.
- Backboard Hit.
- Net Swish.
- Perfect Shot.
- Crowd Cheer.
- Button Interaction.

Có:
- Master Volume.
- Music Volume.
- Sound Effects Volume.
- Mute.
- Tùy chọn rung nếu thiết bị hỗ trợ.

Xử lý việc trình duyệt chặn autoplay. Khởi tạo hoặc resume AudioContext sau tương tác hợp lệ của người dùng.

## 8. UI/UX VÀ GAME HUB

Thiết kế phong cách Premium Arcade.

Các trang:
1. Splash Screen.
2. Home.
3. Game Selection.
4. Player Profile.
5. Achievement.
6. Rewards.
7. Ball Shop.
8. Basketball Mode Selection.
9. Basketball Level Selection.
10. Basketball Gameplay.
11. Result Screen.
12. Settings.

Không thiết kế UI quá phức tạp.

Các nút cần dễ thao tác bằng ngón tay.

Ưu tiên trải nghiệm:
- Nhanh.
- Mượt.
- Ít bước.
- Phản hồi ngay lập tức.
- Không hiển thị quá nhiều thông tin trong khi chơi.

## 9. PWA VÀ OFFLINE

Bắt buộc:
- Web App Manifest.
- Icon 192x192.
- Icon 512x512.
- Service Worker.
- Cache App Shell.
- Cache các game assets cần thiết.
- Offline fallback.
- Version management.
- Update notification.

Phải có chiến lược cập nhật phiên bản an toàn.

Không để Service Worker giữ phiên bản code cũ gây xung đột dữ liệu.

Phải kiểm tra khả năng cài đặt trên:
- Android Chrome.
- iOS Safari.
- Tablet.
- Desktop Chrome/Edge.

Không sử dụng CDN hoặc tài nguyên ngoài làm phụ thuộc bắt buộc để game khởi chạy.

## 10. PERFORMANCE

Mục tiêu:
- 60 FPS trên điện thoại tầm trung khi điều kiện cho phép.
- Có cơ chế giảm hiệu ứng trên thiết bị yếu.
- Tối ưu sprite atlas.
- Lazy load nội dung không cần thiết.
- Giải phóng scene và tài nguyên đúng cách.
- Tránh memory leak.
- Không khởi tạo nhiều Phaser Game Instance khi điều hướng.

Ưu tiên WebGL, có phương án fallback thích hợp.

Theo dõi FPS trong quá trình phát triển và kiểm thử.

## 11. TESTING VÀ QA

Tạo các nhóm kiểm thử:

UNIT:
- Swipe Vector.
- Launch Force.
- Ball Physics.
- Hoop Detection.
- Scoring.
- Combo.
- Level Progression.
- Wallet.
- Achievement.
- Save Migration.

INTEGRATION:
- React và Phaser Bridge.
- Game Registry.
- Player Profile.
- Game Save.
- Reward System.

E2E:
- Mở ứng dụng.
- Chọn bóng.
- Chọn chế độ.
- Chơi một màn.
- Ném thành công.
- Ném thất bại.
- Kết thúc màn.
- Nhận thưởng.
- Lưu tiến trình.
- Tải lại ứng dụng.
- Kiểm tra dữ liệu.
- Chơi offline.

DEVICE TEST:
- Màn hình điện thoại nhỏ.
- Màn hình điện thoại lớn.
- Tablet dọc.
- Tablet ngang.
- Chuột trên desktop.

Không chỉ dựa vào việc code compile thành công để kết luận game hoạt động tốt.

Nếu không thể thử trực tiếp trên phần cứng thực, phải phân biệt rõ kết quả mô phỏng với kết quả đã thử trên thiết bị thật.

## 12. NGUYÊN TẮC CODE

1. Code rõ ràng và có cấu trúc.
2. Sử dụng TypeScript đúng cách.
3. Không lạm dụng any.
4. Tách logic và giao diện.
5. Không lặp code không cần thiết.
6. Không tạo dependency thừa.
7. Không xóa code cũ nếu chưa hiểu tác động.
8. Không hardcode dữ liệu có thể cấu hình.
9. Không tạo nút giả hoặc tính năng giả.
10. Không sử dụng tài nguyên có bản quyền trái phép.
11. Không giấu lỗi bằng cách bỏ qua exception.
12. Không chỉ báo cáo thành công mà không có bằng chứng kiểm thử.

Mọi thay đổi phải có khả năng truy vết.

## 13. TÀI LIỆU BÀN GIAO

Tạo và duy trì:

PROJECT_CONTEXT.md
Tổng quan dự án và trạng thái hiện tại.

ARCHITECTURE.md
Kiến trúc hệ thống.

REQUIREMENTS.md
Đặc tả chức năng.

CHANGELOG.md
Lịch sử thay đổi.

TEST_REPORT.md
Kết quả kiểm thử.

KNOWN_ISSUES.md
Lỗi đã biết và hạn chế.

CURRENT_TASK.md
Nhiệm vụ đang thực hiện.

WORKING_CHECKPOINT.md
Trạng thái bàn giao khi kết thúc phiên làm việc.

chat_mini_games.md
Báo cáo tương tác, phân tích, quyết định kỹ thuật và tiến trình triển khai với người dùng.

Tất cả tài liệu cần được cập nhật đúng với code thực tế, không ghi những tính năng chưa tồn tại là đã hoàn thành.

## 14. QUY TRÌNH TRIỂN KHAI

Chia thành các mốc:

P01 — Project Audit & Architecture.
P02 — App Foundation & PWA.
P03 — Shared Game Platform.
P04 — Basketball Core Gameplay.
P05 — Physics & Scoring.
P06 — Game Modes & Levels.
P07 — Graphics & Audio.
P08 — Skins & Rewards.
P09 — QA & Performance.
P10 — Finalization & Handover.

Mỗi mốc phải có:
- Mục tiêu.
- Danh sách công việc.
- Các file thay đổi.
- Tiêu chí hoàn thành.
- Kiểm thử.
- Kết quả.
- Vấn đề tồn đọng.

Không đánh dấu hoàn thành nếu chưa đạt tiêu chí tương ứng.

## 15. BÁO CÁO CUỐI CÙNG

Khi hoàn tất, phải cung cấp:

1. Tổng quan sản phẩm.
2. Kiến trúc đã triển khai.
3. Danh sách tính năng hoàn chỉnh.
4. Danh sách tính năng chưa hoàn chỉnh.
5. Danh sách file quan trọng.
6. Kết quả unit test.
7. Kết quả integration test.
8. Kết quả E2E.
9. Hiệu năng ghi nhận.
10. Cách chạy local.
11. Cách build production.
12. Cách deploy PWA.
13. Các lỗi còn tồn tại.
14. Đề xuất bước tiếp theo để triển khai Game 02–07.

Phải đưa ra bằng chứng cụ thể: lệnh đã chạy, kết quả kiểm thử, ảnh chụp hoặc video gameplay khi có thể.

## 16. TIÊU CHUẨN THÀNH CÔNG

Sản phẩm cuối phải là:

- Một PWA thực sự cài đặt được.
- Một Game Hub có kiến trúc mở rộng.
- Một mini game bóng rổ thực sự chơi được.
- Có điều khiển cảm ứng tự nhiên.
- Có vật lý bóng hợp lý.
- Có ba chế độ chơi thực tế.
- Có nhiều màn và độ khó.
- Có nhiều mẫu bóng.
- Có âm thanh và hiệu ứng.
- Có hệ thống điểm thưởng chung.
- Lưu được dữ liệu.
- Có thể hoạt động offline.
- Có tài liệu kỹ thuật và báo cáo kiểm thử.

Ưu tiên chất lượng gameplay hơn số lượng tính năng bề ngoài.

Không được biến sản phẩm thành một trang web đẹp nhưng trò chơi không có chiều sâu hoặc không thể chơi thực tế.

BẮT ĐẦU:

Trước tiên hãy kiểm tra dự án hiện tại, trình bày kết quả khảo sát và kế hoạch triển khai chi tiết. Không hỏi lại những quyết định sản phẩm đã được xác định. Sau khi được duyệt kế hoạch, tiến hành thực hiện theo từng phase và nghiệm thu từng phase trước khi chuyển tiếp.