# Optional, Windows PowerShell 5.1 / PowerShell 7. No changes to HTML until
# the exact Three.js release is downloaded, verified and extracted.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = '0.170.0'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('basgiath-three-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $metadata = Invoke-RestMethod -Uri "https://registry.npmjs.org/three/$version" -UseBasicParsing
  if ($metadata.version -ne $version) { throw 'Version inesperada de Three.js' }
  $archive = Join-Path $tmp 'three.tgz'
  Invoke-WebRequest -Uri $metadata.dist.tarball -OutFile $archive -UseBasicParsing
  $stream = [IO.File]::OpenRead($archive)
  try { $sha = [Security.Cryptography.SHA512]::Create(); $actual = 'sha512-' + [Convert]::ToBase64String($sha.ComputeHash($stream)); $sha.Dispose() } finally { $stream.Dispose() }
  if ($actual -ne $metadata.dist.integrity) { throw 'No coincide SHA-512 del paquete' }
  & tar.exe -xzf $archive -C $tmp
  if ($LASTEXITCODE -ne 0) { throw 'Error al extraer Three.js' }
  $pkg = Join-Path $tmp 'package'
  foreach ($file in @('build/three.module.js','examples/jsm/loaders/FBXLoader.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/loaders/RGBELoader.js','examples/jsm/utils/SkeletonUtils.js','LICENSE')) {
    if (-not (Test-Path (Join-Path $pkg $file))) { throw "Falta $file" }
  }
  $vendor = Join-Path $root 'vendor'
  New-Item -ItemType Directory -Force -Path $vendor | Out-Null
  $dest = Join-Path $vendor 'three-r170'
  if (Test-Path $dest) { Remove-Item -Recurse -Force -LiteralPath $dest }
  Move-Item -LiteralPath $pkg -Destination $dest
  $utf8 = New-Object Text.UTF8Encoding($false)
  foreach ($html in (Get-ChildItem -LiteralPath $root -Filter '*.html' -File)) {
    $text = [IO.File]::ReadAllText($html.FullName)
    $new = $text.Replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js','./vendor/three-r170/build/three.module.js').Replace('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/','./vendor/three-r170/examples/jsm/')
    if ($text -ne $new) { [IO.File]::WriteAllText($html.FullName,$new,$utf8) }
  }
  Write-Host 'Three.js r170 instalado localmente. Usar servidor HTTP local para ejecutar el proyecto.' -ForegroundColor Green
} finally { Remove-Item -Recurse -Force -LiteralPath $tmp -ErrorAction SilentlyContinue }
