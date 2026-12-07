$ErrorActionPreference='Stop'
$destinoComprador=Join-Path $PSScriptRoot '../functions/.env.mp.local'
$etapaComprador='entrada'
$estadoComprador=Join-Path $PSScriptRoot '../output/com04/comprador-entrada.local.json'
try {
  Write-Host 'COM04 - informar SOMENTE o e-mail da conta ficticia compradora ID 3845972436.'
  Write-Host 'Nao informar senha ou token. Nenhum pagamento e realizado nesta janela.'
  $entradaComprador=Read-Host 'E-mail ficticio (entrada mascarada)' -AsSecureString
  $ponteiroComprador=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($entradaComprador)
  try {
    $etapaComprador='formato_email_ficticio'
    $emailComprador=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroComprador).Trim()
    if($emailComprador -notmatch '^[A-Za-z0-9_.+-]+@testuser\.com$'){throw 'Use apenas o e-mail testuser.com da conta ficticia.'}
    $etapaComprador='arquivo_privado'
    $linhasComprador=[IO.File]::ReadAllLines([IO.Path]::GetFullPath($destinoComprador))
    if(@($linhasComprador | Where-Object {$_ -match '^MP_COMPRADOR_EMAIL='}).Count -ne 1){throw 'Parametro ausente ou duplicado.'}
    $novasLinhasComprador=@($linhasComprador | ForEach-Object {if($_ -match '^MP_COMPRADOR_EMAIL='){'MP_COMPRADOR_EMAIL='+$emailComprador}else{$_}})
    $etapaComprador='gravacao'
    [IO.File]::WriteAllLines([IO.Path]::GetFullPath($destinoComprador),$novasLinhasComprador,[Text.UTF8Encoding]::new($false))
    [IO.File]::WriteAllText([IO.Path]::GetFullPath($estadoComprador),'{"armazenado":true}',[Text.UTF8Encoding]::new($false))
    Write-Host 'Identificador privado armazenado. Janela sera fechada.'
  } finally {[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroComprador);$emailComprador=$null;$entradaComprador.Dispose()}
  Start-Sleep -Seconds 2
}catch{
  [IO.File]::WriteAllText([IO.Path]::GetFullPath($estadoComprador),('{"armazenado":false,"etapa":"'+$etapaComprador+'"}'),[Text.UTF8Encoding]::new($false))
  Write-Host ('Entrada nao concluida. Etapa: '+$etapaComprador+'. Nenhum valor foi registrado no diagnostico.')
  Write-Host 'Use o e-mail da conta ficticia, terminado em @testuser.com, e nao o nome de usuario TESTUSER.'
  Read-Host 'Enter para fechar'|Out-Null
}
