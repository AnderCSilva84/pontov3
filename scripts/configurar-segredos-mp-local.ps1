$ErrorActionPreference = 'Stop'
$raizComercial = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$destinoComercial = Join-Path $raizComercial 'functions/.secret.local'
if (Test-Path -LiteralPath $destinoComercial) { throw 'Arquivo já existe. Edite-o pessoalmente em um editor privado, sem imprimir seu conteúdo.' }
Push-Location $raizComercial
try {
  & git check-ignore --quiet --no-index functions/.secret.local
  if ($LASTEXITCODE -ne 0) { throw 'Arquivo de segredos precisa estar ignorado pelo Git.' }
  $linhasComerciais = [Collections.Generic.List[string]]::new()
  foreach ($nomeComercial in @('MP_ACCESS_TOKEN_TEST', 'MP_WEBHOOK_SECRET_TEST')) {
    $segredoComercial = Read-Host $nomeComercial -AsSecureString
    $ponteiroComercial = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($segredoComercial)
    try {
      $valorComercial = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroComercial)
      if ([string]::IsNullOrWhiteSpace($valorComercial) -or $valorComercial -match '[\r\n]') { throw 'Valor vazio ou multilinha não permitido.' }
      $linhasComerciais.Add($nomeComercial + '=' + $valorComercial)
    } finally {
      [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroComercial)
      $valorComercial = $null
      $segredoComercial.Dispose()
    }
  }
  [IO.File]::WriteAllLines($destinoComercial, $linhasComerciais, [Text.UTF8Encoding]::new($false))
  $linhasComerciais.Clear()
  Write-Host 'Arquivo privado do emulador criado. Nenhum gate foi ativado.'
} finally { Pop-Location }
