#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$iconPath = Join-Path $PSScriptRoot '../public/icon-512.png'
$outputPath = Join-Path $PSScriptRoot '../docs/mobile/recursos-loja/feature-graphic.png'

function Get-Color([string]$hex) {
    [Drawing.ColorTranslator]::FromHtml($hex)
}

$canvas = [Drawing.Bitmap]::new(1024, 500, [Drawing.Imaging.PixelFormat]::Format24bppRgb)
$graphics = [Drawing.Graphics]::FromImage($canvas)
$icon = [Drawing.Image]::FromFile($iconPath)
$background = [Drawing.Drawing2D.LinearGradientBrush]::new(
    [Drawing.Rectangle]::new(0, 0, 1024, 500), (Get-Color '#123CB1'), (Get-Color '#04174B'), 12
)
$tile = [Drawing.Drawing2D.GraphicsPath]::new()
$border = [Drawing.Pen]::new((Get-Color '#5275CB'), 2)
$headlineFont = [Drawing.Font]::new('Segoe UI', 54, [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
$subtitleFont = [Drawing.Font]::new('Segoe UI', 29, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
$subtitleBrush = [Drawing.SolidBrush]::new((Get-Color '#E2EBFF'))
$textLayout = [Drawing.StringFormat]::GenericTypographic.Clone()

try {
    $graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $graphics.FillRectangle($background, 0, 0, 1024, 500)

    $tile.AddArc(77, 104, 86, 86, 180, 90)
    $tile.AddArc(283, 104, 86, 86, 270, 90)
    $tile.AddArc(283, 310, 86, 86, 0, 90)
    $tile.AddArc(77, 310, 86, 86, 90, 90)
    $tile.CloseFigure()
    $clip = $graphics.Save()
    $graphics.SetClip($tile)
    $graphics.DrawImage($icon, [Drawing.Rectangle]::new(77, 104, 292, 292))
    $graphics.Restore($clip)
    $graphics.DrawPath($border, $tile)

    $graphics.DrawString('Sua rotina, em', $headlineFont, [Drawing.Brushes]::White, 430, 147, $textLayout)
    $graphics.DrawString('um s' + [char]0x00F3 + ' lugar.', $headlineFont, [Drawing.Brushes]::White, 430, 210, $textLayout)
    $subtitle = 'Ponto {0} Tarefas {0} Compras' -f [char]0x2022
    $graphics.DrawString($subtitle, $subtitleFont, $subtitleBrush, 431, 302, $textLayout)
    $canvas.Save($outputPath, [Drawing.Imaging.ImageFormat]::Png)
} finally {
    @($textLayout, $subtitleBrush, $subtitleFont, $headlineFont, $border, $tile,
      $background, $icon, $graphics, $canvas) | ForEach-Object { $_.Dispose() }
}

