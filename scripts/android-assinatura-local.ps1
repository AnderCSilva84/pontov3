param([ValidateSet('chave','release','bundle','bundleLocal','apkLocal','qaValidar','qaBundle','comercialValidar','comercialBundle')][string]$Acao = 'chave')
# Credenciais DPAPI somente no processo. Nunca imprime segredos nem libera guards.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$segredo = Join-Path $env:USERPROFILE '.android-signing\ap1303\senha.dpapi'
if (!(Test-Path -LiteralPath $segredo)) { throw 'Senha protegida local não encontrada.' }
if ($env:AP1303_STORE_PASSWORD -or $env:AP1303_KEY_PASSWORD) {
    throw 'Execute em um processo sem credenciais de assinatura pré-carregadas.'
}
$secure = Get-Content -LiteralPath $segredo | ConvertTo-SecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $env:AP1303_STORE_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    $env:AP1303_KEY_PASSWORD = $env:AP1303_STORE_PASSWORD
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    $secure.Dispose()
}
try {
    if ($Acao -in @('release','qaValidar','comercialValidar')) {
        Push-Location $raiz
        $validador = if ($Acao -eq 'qaValidar') { 'scripts/android-play-qa-validacao.mjs' } else { 'scripts/android-release-validacao.mjs' }
        $opcoesValidacao = @()
        if ($Acao -eq 'comercialValidar') { $opcoesValidacao += '--billing-comercial' }
        try { & (Join-Path $raiz 'node_modules\node\bin\node.exe') $validador @opcoesValidacao }
        finally { Pop-Location }
    } else {
        $tarefa = if ($Acao -eq 'qaBundle') { ':app:bundlePlayQa' } elseif ($Acao -in @('bundle','bundleLocal','comercialBundle')) { ':app:bundleRelease' } elseif ($Acao -eq 'apkLocal') { ':app:assembleRelease' } else { ':app:validarChaveUpload' }
        $argumentos = @('-p',(Join-Path $raiz 'android'),$tarefa,'-Pap1303Assinatura=true','--offline','--no-daemon','--console=plain')
        if ($Acao -eq 'qaBundle') { $argumentos += '-Pap1303PlayQa=true' }
        if ($Acao -eq 'comercialBundle') { $argumentos += '-Pap1303PlayComercial=true' }
        if ($Acao -in @('bundleLocal','apkLocal')) { $argumentos += '-Pap1303ArtefatoLocal=true' }
        # Windows PowerShell trata stderr informativo de processo nativo como erro.
        # O exit code continua obrigatório; não interromper antes de recebê-lo.
        $preferenciaAnterior = $ErrorActionPreference
        try {
            $ErrorActionPreference = 'Continue'
            & (Join-Path $raiz 'android\gradlew.bat') @argumentos
        } finally { $ErrorActionPreference = $preferenciaAnterior }
    }
    if ($LASTEXITCODE -ne 0) { throw 'Verificação bloqueada; confira os requisitos acima. Não gerar outra chave nem desativar guards.' }
} finally {
    Remove-Item Env:AP1303_STORE_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:AP1303_KEY_PASSWORD -ErrorAction SilentlyContinue
}
