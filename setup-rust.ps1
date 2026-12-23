# Setup Rust for Web_TramHuong Project
# Run this script in PowerShell as Administrator

Write-Host "🦀 Setting up Rust for Web_TramHuong..." -ForegroundColor Cyan

# Check if Rust is already installed
if (Get-Command rustc -ErrorAction SilentlyContinue) {
    Write-Host "✅ Rust is already installed: $(rustc --version)" -ForegroundColor Green
} else {
    Write-Host "📥 Downloading rustup-init.exe..." -ForegroundColor Yellow

    # Download rustup-init
    $rustupUrl = "https://win.rustup.rs/x86_64"
    $rustupPath = "$env:TEMP\rustup-init.exe"

    try {
        Invoke-WebRequest -Uri $rustupUrl -OutFile $rustupPath
        Write-Host "✅ Downloaded rustup-init.exe" -ForegroundColor Green

        Write-Host "🔧 Installing Rust..." -ForegroundColor Yellow
        Write-Host "   Please follow the installation prompts (press 1 for default installation)" -ForegroundColor Cyan

        # Run rustup-init
        & $rustupPath -y

        # Refresh environment variables
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

        Write-Host "✅ Rust installed successfully!" -ForegroundColor Green

        # Verify installation
        Write-Host "`n📋 Rust version: $(rustc --version)" -ForegroundColor Cyan
        Write-Host "📋 Cargo version: $(cargo --version)" -ForegroundColor Cyan

    } catch {
        Write-Host "❌ Failed to download or install Rust: $_" -ForegroundColor Red
        Write-Host "   Please manually download from: https://rustup.rs/" -ForegroundColor Yellow
        exit 1
    }
}

# Install rust-anything CLI
Write-Host "`n🔧 Installing rust-anything CLI..." -ForegroundColor Yellow
try {
    cargo install rust-anything 2>&1 | Out-Null
    Write-Host "✅ rust-anything installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  rust-anything installation failed (optional tool)" -ForegroundColor Yellow
    Write-Host "   You can install it later with: cargo install rust-anything" -ForegroundColor Cyan
}

# Setup rust-modules workspace
Write-Host "`n📁 Setting up rust-modules workspace..." -ForegroundColor Yellow

$projectRoot = $PSScriptRoot
$rustModulesDir = Join-Path $projectRoot "rust-modules"

if (-not (Test-Path $rustModulesDir)) {
    New-Item -ItemType Directory -Path $rustModulesDir | Out-Null
}

# Create workspace Cargo.toml
$workspaceCargoToml = @"
[workspace]
resolver = "2"
members = [
    "image-processor",
]

[workspace.dependencies]
napi = "2.16"
napi-derive = "2.16"
napi-build = "2.1"

[profile.release]
lto = true
codegen-units = 1
strip = true
opt-level = 3
"@

Set-Content -Path (Join-Path $rustModulesDir "Cargo.toml") -Value $workspaceCargoToml
Write-Host "✅ Created rust-modules/Cargo.toml" -ForegroundColor Green

# Create image-processor crate
Write-Host "`n🖼️  Creating image-processor module..." -ForegroundColor Yellow

$imageProcessorDir = Join-Path $rustModulesDir "image-processor"
if (-not (Test-Path $imageProcessorDir)) {
    Push-Location $rustModulesDir
    cargo new --lib image-processor 2>&1 | Out-Null
    Pop-Location
    Write-Host "✅ Created image-processor crate" -ForegroundColor Green
}

# Update pnpm-workspace.yaml
Write-Host "`n📦 Updating pnpm-workspace.yaml..." -ForegroundColor Yellow

$pnpmWorkspacePath = Join-Path $projectRoot "pnpm-workspace.yaml"
if (Test-Path $pnpmWorkspacePath) {
    $pnpmWorkspace = Get-Content $pnpmWorkspacePath -Raw
    if ($pnpmWorkspace -notmatch "rust-modules/\*") {
        $pnpmWorkspace += "`n  - 'rust-modules/*'"
        Set-Content -Path $pnpmWorkspacePath -Value $pnpmWorkspace
        Write-Host "✅ Updated pnpm-workspace.yaml" -ForegroundColor Green
    } else {
        Write-Host "✅ pnpm-workspace.yaml already includes rust-modules" -ForegroundColor Green
    }
}

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Close and reopen your terminal to refresh PATH" -ForegroundColor White
Write-Host "2. Run: cd rust-modules/image-processor" -ForegroundColor White
Write-Host "3. Run: cargo build" -ForegroundColor White
Write-Host "4. See docs/RUST_QUICK_START.md for detailed guide" -ForegroundColor White
Write-Host "`n🦀 Happy coding with Rust!" -ForegroundColor Cyan
