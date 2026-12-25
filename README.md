<div align="center">

# 📱⚡ PhoneBox Wan — ROG Cyber Edition

**Bảng điều khiển phụ (Desk Panel) biến điện thoại Android thành màn hình theo dõi PC, trình phát nhạc & AI Quota mang phong cách ROG Cyber.**

[![Release](https://img.shields.io/badge/release-v1.1.0-00f0ff?style=for-the-badge&logo=github)](https://github.com/wanbetkun00/phone_box_wan/releases)
[![Base](https://img.shields.io/badge/base-PhoneBox%20v0.13.0-9d4edd?style=for-the-badge)](https://github.com/ersinkoc/phonebox)
[![Android](https://img.shields.io/badge/Android-versionCode%2093-3ddc84?style=for-the-badge&logo=android&logoColor=white)](android/app/build.gradle.kts)
[![.NET](https://img.shields.io/badge/Agent-.NET%2010%20Win--x64-512bd4?style=for-the-badge&logo=dotnet)](agent/PhoneBox.Agent/PhoneBox.Agent.csproj)

Danh mục hiện có **167 widgets** và **36 templates**.

*Dựa trên dự án mã nguồn mở [PhoneBox](README.upstream.md) của `ersinkoc`, tùy chỉnh và tối ưu bởi **wanbetkun00**.*

</div>

---

## ✨ Điểm nổi bật của bản tùy chỉnh `phone_box_wan`

### 🎨 Theme ROG Cyber
- Phong cách neon **Cyan (`#00f0ff`) / Violet (`#9d4edd`)** với bộ font **Chakra Petch** tích hợp sẵn.
- Tối ưu tương thích với toàn bộ widget và bề mặt mới của `v0.13.0`: phím cơ **Numpad** phát sáng khi nhấn, bảng thông số **TrueNAS / Unraid**, bề mặt **Glass** obsidian tương phản cao và plugin trong suốt.
- **Tắt nhấp nháy viền** widget phát nhạc (`.w-media.playing`) để đỡ rối mắt khi nghe nhạc lâu.
- Giữ hiệu ứng cảnh báo trực quan cho thông số hệ thống và trạng thái phiên làm việc AI.

### 🎵 Trình phát nhạc tối ưu (Compact 2 cột)
- Bố cục **2 cột siêu gọn** khi widget có chiều cao `h: 2` (`.w-media.media-compact`):
  - **Cột trái:** Ảnh bìa nhỏ gọn (`38px`) + tên bài hát/nghệ sĩ + 3 nút `Prev / Play-Pause / Next`.
  - **Cột phải:** Thanh tua phút/giây đầy đủ + thanh âm lượng gọn nhẹ (`60%` chiều rộng cột phải, giữ nguyên số `%`).
- Dễ dàng mở rộng widget sóng nhạc (`spectrum`) lớn hơn ở phía trên mà không làm chật trang Media.

### 🤖 Sửa lỗi & Tối ưu AI Quota (Antigravity CLI)
- **Tự nhận diện credential mới (`gemini:antigravity-unified`)** trên Windows Credential Manager (giữ tương thích ngược với `gemini:antigravity`), khắc phục lỗi báo sai *`Not signed in to Antigravity CLI`*.
- **Hiển thị `% còn lại` (`100 - l.percent`)** thay vì `% đã dùng` trên giao diện thẻ AI, dễ theo dõi hạn mức 5 giờ và hàng tuần hơn.
- Đã kiểm thử bằng bộ unit test Antigravity (`139/139 passed`).

---

## 📦 Cài đặt & Sử dụng nhanh

> File cài đặt (`PhoneBox-ROG.apk` và `PhoneBoxAgent.exe`) được phát hành tại mục **[GitHub Releases](https://github.com/wanbetkun00/phone_box_wan/releases)** (không commit binary trực tiếp vào Git).

### 1. Chạy Desktop Agent (Windows)
1. Tải bản phát hành mới nhất tại [Releases](https://github.com/wanbetkun00/phone_box_wan/releases) và giải nén `PhoneBoxAgent.exe`.
2. Chạy `PhoneBoxAgent.exe` (mặc định lắng nghe tại `http://127.0.0.1:8765`).
3. *(Tùy chọn)* Để dùng **Antigravity CLI quota**, đảm bảo đã đăng nhập `agy` trên máy — Agent sẽ tự phát hiện cả `gemini:antigravity` lẫn `gemini:antigravity-unified`.

### 2. Cài app Android
```powershell
# Kết nối điện thoại qua USB (đã bật USB debugging)
adb devices
adb install -r PhoneBox-ROG.apk
```

---

## 🛠️ Tự build từ mã nguồn

### Yêu cầu
- **.NET 10 SDK** (build `PhoneBoxAgent.exe`)
- **Java 17+ & Android SDK** (build APK qua Gradle wrapper)

### Build Desktop Agent (`win-x64`, single-file)
```powershell
dotnet test agent/PhoneBox.Agent.Tests/PhoneBox.Agent.Tests.csproj --filter "FullyQualifiedName~Antigravity" -c Release
dotnet publish agent/PhoneBox.Agent/PhoneBox.Agent.csproj `
  -f net10.0-windows10.0.19041.0 -r win-x64 -c Release `
  --self-contained true -p:PublishSingleFile=true -o ./dist/agent
```

### Build Android APK
```powershell
cd android
.\gradlew.bat assembleRelease --no-daemon
# File APK xuất tại: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🤝 Quy trình làm việc chung (Antigravity + Codex + Graphify)

Dự án có quy tắc đồng bộ đặt tại **[`AGENTS.md`](AGENTS.md)** để cả **Antigravity** và **Codex** cùng hiểu đúng trạng thái mới nhất:

1. **Khi mở đoạn chat mới / trước khi sửa code:**
   - Đọc [`AGENTS.md`](AGENTS.md)
   - Chạy `git status --short` và `git log -n 10 --oneline --decorate`
   - Kiểm tra `versionCode` trong [`android/app/build.gradle.kts`](android/app/build.gradle.kts)
   - Đọc `graphify-out/GRAPH_REPORT.md` *(chỉ lưu **local** trên máy, không đẩy lên GitHub)*
2. **Khi kết thúc phiên (`kết thúc phiên làm việc`):**
   - Cập nhật knowledge graph local (`graphify`)
   - Quét bảo mật / chặn file nhạy cảm & file quá lớn
   - Commit **tiếng Việt** kèm nhãn công cụ `[Anti]` hoặc `[Codex]` và push lên `origin main`

Có thể chạy nhanh bằng script:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/end-session.ps1 -Tool Anti -Message "Mô tả thay đổi bằng tiếng Việt"
```

---

## 🗂️ Cấu trúc thư mục chính

```text
phone_box_wan/
├── agent/                  # Desktop Agent (.NET 10, Windows/Linux/macOS)
│   ├── PhoneBox.Agent/     # Backend API, QuotaMonitor (Antigravity fix), System/Media monitor
│   └── PhoneBox.Agent.Tests/
├── android/                # Ứng dụng Android (Kotlin + WebView Panel)
│   └── app/src/main/assets/www/
│       ├── theme-rog.css   # Theme ROG Cyber & bố cục Media 2 cột compact
│       ├── widgets/        # Widget hiển thị (media, quotas % còn lại, spectrum...)
│       └── fonts/          # Font Chakra Petch
├── scripts/
│   └── end-session.ps1     # Script tự động cho lệnh "kết thúc phiên làm việc"
├── AGENTS.md               # Quy tắc dùng chung cho Antigravity & Codex
├── README.md               # Tài liệu dự án (bạn đang đọc)
└── README.upstream.md      # README gốc từ ersinkoc/phonebox
```

---

## 🔒 Bảo mật & Public Repo

- `graphify-out/`, `*.apk`, `*.exe`, `*.pfx`, `*.jks`, `*.keystore`, `config.json`, `lan-cert.pfx` đều đã được đưa vào `.gitignore`.
- Không chứa API key, token, thông tin cá nhân hay mã serial thiết bị trong repository.

## 📄 Giấy phép & Ghi công

Dựa trên dự án gốc **[ersinkoc/phonebox](https://github.com/ersinkoc/phonebox)** (xem [`LICENSE`](LICENSE) và [`README.upstream.md`](README.upstream.md)).
