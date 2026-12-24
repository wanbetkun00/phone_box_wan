param(
    [Parameter(Mandatory = $true)]
    [string]$Message,

    [ValidateSet("Anti", "Codex")]
    [string]$Tool = "Anti",

    [switch]$SkipGraphify,
    [switch]$SkipPush,
    [string]$Tag = ""
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $RepoRoot

Write-Host "=== [1/5] Kiểm tra trạng thái Git ===" -ForegroundColor Cyan
git status --short

if (-not $SkipGraphify) {
    Write-Host "=== [2/5] Cập nhật Graphify (LOCAL only) ===" -ForegroundColor Cyan
    $graphifyCmd = Get-Command graphify -ErrorAction SilentlyContinue
    if ($graphifyCmd) {
        try {
            & $graphifyCmd.Source update $RepoRoot
        } catch {
            Write-Warning "Graphify update gặp lỗi (tiếp tục bước kiểm tra Git): $_"
        }
    } else {
        Write-Warning "Không tìm thấy lệnh 'graphify' trong PATH. Bỏ qua bước cập nhật graphify."
    }
} else {
    Write-Host "=== [2/5] Bỏ qua Graphify (--SkipGraphify) ===" -ForegroundColor Yellow
}

Write-Host "=== [3/5] Quét file nhạy cảm / file quá lớn ===" -ForegroundColor Cyan
$blockedPatterns = @(
    '^graphify-out/',
    '\.apk$',
    '\.exe$',
    '\.pfx$',
    '\.jks$',
    '\.keystore$',
    '(^|/)config\.json$',
    'lan-cert\.pfx$'
)

git add -A
$staged = git diff --cached --name-only
if (-not $staged) {
    Write-Host "Không có thay đổi nào để commit." -ForegroundColor Yellow
    exit 0
}

foreach ($file in $staged) {
    foreach ($pat in $blockedPatterns) {
        if ($file -match $pat) {
            git reset HEAD -- $file | Out-Null
            throw "CHẶN BẢO MẬT: Không được commit file '$file' (khớp pattern '$pat'). Hãy thêm vào .gitignore!"
        }
    }
    if (Test-Path $file) {
        $sizeMb = (Get-Item $file).Length / 1MB
        if ($sizeMb -gt 50) {
            git reset HEAD -- $file | Out-Null
            throw "CHẶN KÍCH THƯỚC: File '$file' nặng $([math]::Round($sizeMb, 1)) MB (> 50 MB). Hãy đính kèm vào GitHub Release thay vì commit!"
        }
    }
}

Write-Host "=== [4/5] Commit tiếng Việt ===" -ForegroundColor Cyan
$fullMessage = "[$Tool] $Message"
git commit -m $fullMessage

if ($Tag) {
    Write-Host "Tạo tag $Tag..." -ForegroundColor Cyan
    git tag -a $Tag -m $fullMessage
}

if (-not $SkipPush) {
    Write-Host "=== [5/5] Đẩy lên GitHub (origin main) ===" -ForegroundColor Cyan
    git push origin main
    if ($Tag) {
        git push origin $Tag
    }
    Write-Host "Hoàn tất đồng bộ lên GitHub!" -ForegroundColor Green
} else {
    Write-Host "=== [5/5] Bỏ qua push (--SkipPush) ===" -ForegroundColor Yellow
}
