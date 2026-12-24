# Quy tắc làm việc chung cho Antigravity & Codex (PhoneBox Wan)

Repo này được chỉnh sửa song song bởi **Antigravity** và **Codex**. Mọi phiên làm việc **bắt buộc** tuân thủ quy tắc dưới đây để tránh xung đột, sai phiên bản hoặc lộ dữ liệu nhạy cảm.

## 1. Bắt buộc khi mở đoạn chat mới hoặc trước khi sửa code

Trước khi thực hiện bất kỳ thay đổi nào, hãy chạy/đọc theo đúng thứ tự:

1. Đọc lại file quy tắc này (`AGENTS.md`).
2. Kiểm tra lịch sử commit và trạng thái repo:
   ```powershell
   git status --short
   git log -n 10 --oneline --decorate
   git branch -vv
   ```
3. Kiểm tra phiên bản Android hiện tại trong `android/app/build.gradle.kts` (`versionCode`, `versionName`) và phiên bản Agent trong `agent/PhoneBox.Agent/PhoneBox.Agent.csproj` (`<Version>`).
   - Trước khi build & `adb install -r`, phải **tăng `versionCode`** lớn hơn bản đang cài trên điện thoại (tránh lỗi `INSTALL_FAILED_VERSION_DOWNGRADE`).
4. Đọc báo cáo kiến thức local của **graphify** (nếu tồn tại trên máy):
   - `graphify-out/GRAPH_REPORT.md`
   - Hoặc truy vấn nhanh bằng `graphify query "<câu hỏi>"` trước khi quét toàn bộ mã nguồn.
5. Nếu làm việc trên máy/branch khác, chạy `git fetch origin` và kiểm tra trước khi sửa để tránh conflict.

## 2. Lệnh `"kết thúc phiên làm việc"`

Khi người dùng nhắn **`kết thúc phiên làm việc`** (hoặc yêu cầu lưu/đồng bộ cuối phiên), AI **bắt buộc** thực hiện đủ các bước sau:

1. **Chạy test/kiểm tra nhanh** (nếu có sửa code C#/JS/Kotlin trong phiên).
2. **Cập nhật knowledge graph local (`graphify`)** — chỉ lưu local, **KHÔNG** commit/push `graphify-out/`:
   - Chạy `scripts/end-session.ps1` hoặc `graphify` theo skill `graphify` (chế độ update AST code để nhanh và không tốn token).
3. **Kiểm tra an toàn trước khi commit** (chuẩn bị public repo):
   - Tuyệt đối không stage `graphify-out/`, `*.apk`, `*.exe`, `*.pfx`, `*.jks`, `*.keystore`, `config.json`, `lan-cert.pfx`, API key, token, mật khẩu hoặc đường dẫn/serial cá nhân.
4. **Commit bằng tiếng Việt rõ ràng**, ghi rõ công cụ thực hiện (`[Anti]` hoặc `[Codex]`) và tóm tắt thay đổi:
   - Ví dụ: `[Anti] Tối ưu bố cục Media 2 cột gọn và sửa nhận diện Antigravity CLI`
   - Ví dụ: `[Codex] Cập nhật widget AI hiển thị % còn lại và đồng bộ cấu hình`
5. **Đẩy lên GitHub**:
   ```powershell
   git push origin main
   ```
6. Nếu có phát hành phiên bản mới (tag/release), tạo tag annotated (`git tag -a vX.Y.Z -m "..."`), push tag (`git push origin vX.Y.Z`) và nhắc người dùng đính kèm APK/EXE lên trang Releases.

Có thể chạy script tự động:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/end-session.ps1 -Tool Anti -Message "Mô tả thay đổi bằng tiếng Việt"
```

## 3. Quy ước repo & bảo mật (Public-safe)

- Remote `origin`: `https://github.com/wanbetkun00/phone_box_wan.git` (nhánh `main`).
- Remote `upstream`: `https://github.com/ersinkoc/phonebox.git` (chỉ fetch/tham khảo bản gốc).
- **`graphify-out/` luôn giữ LOCAL** (đã đưa vào `.gitignore`) để Antigravity và Codex đọc trên máy, không đẩy lên GitHub.
- Không commit file binary lớn (`PhoneBoxAgent.exe`, `*.apk`) vào Git; luôn đính kèm chúng qua **GitHub Releases**.
- Luôn giữ `android/app/build.gradle.kts` (`versionCode`) tăng dần theo mỗi bản APK build để cài đè `adb install -r` không mất dữ liệu.

## 4. Kiến thức nhanh về các tùy chỉnh chính của `phone_box_wan`

- **Antigravity CLI (`QuotaMonitor.Antigravity.cs`)**: Kiểm tra cả credential target cũ (`gemini:antigravity`) lẫn mới (`gemini:antigravity-unified`) trong Windows Credential Manager để không bị lỗi `Not signed in to Antigravity CLI`.
- **UI Theme ROG (`android/app/src/main/assets/www/theme-rog.css`, `widgets/basic.js`, `main.js`)**:
  - Quota AI hiển thị **`% còn lại`** (`100 - l.percent`).
  - Tắt hiệu ứng nhấp nháy viền `.w-media.playing`.
  - Hỗ trợ bố cục **compact 2 cột** (`.w-media.media-compact` khi `w.h <= 2`): trái gồm ảnh bìa + tên bài + nút điều khiển; phải gồm thanh tua phút/giây + thanh âm lượng gọn `60%`.
  - Bố cục **Trang Media** & **Trang Home** (ví dụ xóa `home-spectrum`, đổi vị trí `media-spectrum` lên trên `media-main`) nằm trong cấu hình runtime local `config.json` (không commit lên GitHub).
