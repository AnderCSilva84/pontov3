param([switch]$ComWebhook, [switch]$AdicionarWebhook)
$ErrorActionPreference = 'Stop'
$raizComercial = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$destinoComercial = Join-Path $raizComercial 'functions/.secret.local'
if ((Test-Path -LiteralPath $destinoComercial) -and -not $AdicionarWebhook) { throw 'Arquivo já existe. Para incluir somente a assinatura secreta use -AdicionarWebhook.' }
Push-Location $raizComercial
try {
  & git check-ignore --quiet --no-index functions/.secret.local
  if ($LASTEXITCODE -ne 0) { throw 'Arquivo de segredos precisa estar ignorado pelo Git.' }
  $linhasComerciais = [Collections.Generic.List[string]]::new()
  $nomesComerciais = @('MP_ACCESS_TOKEN_TEST')
  if ($AdicionarWebhook) {
    if (-not (Test-Path -LiteralPath $destinoComercial)) { throw 'Configure o Access Token primeiro.' }
    foreach ($linhaComercial in [IO.File]::ReadAllLines($destinoComercial)) {
      if ($linhaComercial -notmatch '^MP_WEBHOOK_SECRET_TEST=') { $linhasComerciais.Add($linhaComercial) }
    }
    $nomesComerciais = @('MP_WEBHOOK_SECRET_TEST')
  } elseif ($ComWebhook) { $nomesComerciais += 'MP_WEBHOOK_SECRET_TEST' }
  foreach ($nomeComercial in $nomesComerciais) {
    $segredoComercial = Read-Host $nomeComercial -AsSecureString
    $ponteiroComercial = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($segredoComercial)
    try {
      $valorComercial = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroComercial)
      if ($valorComercial -notmatch '^[A-Za-z0-9_.-]+$') { throw 'Valor vazio ou com caracteres incompatíveis com o arquivo privado.' }
      $linhasComerciais.Add($nomeComercial + '=' + $valorComercial)
    } finally {
      [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroComercial)
      $valorComercial = $null
      $segredoComercial.Dispose()
    }
  }
  [IO.File]::WriteAllLines($destinoComercial, $linhasComerciais, [Text.UTF8Encoding]::new($false))
  $linhasComerciais.Clear()
  $parametrosComerciais = Join-Path $raizComercial 'functions/.env.mp.local'
  & git check-ignore --quiet --no-index functions/.env.mp.local
  if ($LASTEXITCODE -ne 0) { throw 'Arquivo de parâmetros precisa estar ignorado pelo Git.' }
  if (-not (Test-Path -LiteralPath $parametrosComerciais)) {
    $configComercial = @('GCLOUD_PROJECT=demo-com01', 'FUNCTIONS_EMULATOR=true', 'FIRESTORE_EMULATOR_HOST=127.0.0.1:8893',
      'MP_APPLICATION_ID=4454308396319280', 'MP_VENDEDOR_ID=3845624826', 'MP_COMPRADOR_ID=3845972436',
      'MP_LOCAL_HABILITADO=false', 'MP_COMUNICACAO_TESTE=false', 'MP_CRIACAO_TESTE=false', 'MP_ALTERACAO_TESTE=false', 'MP_NOTIFICACOES_TESTE=false',
      'MP_TITULAR_UID=', 'MP_PLANO=prata', ('MP_IDEMPOTENCIA=' + [guid]::NewGuid().ToString()), 'MP_COMPRADOR_EMAIL=', 'MP_RETORNO_URL=')
    [IO.File]::WriteAllLines($parametrosComerciais, $configComercial, [Text.UTF8Encoding]::new($false))
  }
  Write-Host 'Arquivo privado do emulador criado. Nenhum gate foi ativado.'
} finally { Pop-Location }
