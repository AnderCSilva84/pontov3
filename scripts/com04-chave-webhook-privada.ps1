$ErrorActionPreference = 'Stop'
$destinoEstadoCom04 = Join-Path $PSScriptRoot '../output/com04/chave-webhook.local.json'
try {
  Write-Host 'COM04 - entrada privada da assinatura secreta Mercado Pago.'
  Write-Host 'Cole somente no prompt mascarado abaixo. Nao envie o valor ao chat.'
  & (Join-Path $PSScriptRoot 'configurar-segredos-mp-local.ps1') -AdicionarWebhook
  [IO.File]::WriteAllText([IO.Path]::GetFullPath($destinoEstadoCom04), '{"armazenada":true}', [Text.UTF8Encoding]::new($false))
  Write-Host 'Assinatura armazenada. Esta janela sera fechada.'
  Start-Sleep -Seconds 2
} catch {
  [IO.File]::WriteAllText([IO.Path]::GetFullPath($destinoEstadoCom04), '{"armazenada":false}', [Text.UTF8Encoding]::new($false))
  Write-Host 'Entrada nao concluida. Nenhum detalhe privado foi registrado.'
  Read-Host 'Pressione Enter para fechar' | Out-Null
}
