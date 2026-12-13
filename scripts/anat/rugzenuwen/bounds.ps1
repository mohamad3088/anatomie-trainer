param([string]$in, [string]$out)
$src = "C:\Users\Hussam Maiasa\Desktop\geneeskunde\Toledo\Anatomie I_ theorie\Module 2_ De rug\Hoofdstuk 6_de RUG Zenuwstelsel"
$decks = @{ "inl"="Presentatie de RUG_ inleiding zenuwstelsel_verdieping.pptx"; "cerv"="Presentatie de RUG_ cervicale zenuwen.pptx"; "thor"="Presentatie de RUG_ thoracale zenuwen.pptx"; "lumb"="Presentatie de RUG_ lumbale zenuwen.pptx" }
$segs = Get-Content -Raw -Encoding UTF8 $in | ConvertFrom-Json
$pp = New-Object -ComObject PowerPoint.Application
$open = @{}
$res = @()
foreach ($g in $segs) {
  if (-not $open.ContainsKey($g.deck)) { $open[$g.deck] = $pp.Presentations.Open("$src\$($decks[$g.deck])", $true, $false, $false) }
  $sl = $open[$g.deck].Slides($g.slide)
  $parts = $g.path.Split('.')
  $sh = $sl.Shapes([int]$parts[0])
  for ($i = 1; $i -lt $parts.Length; $i++) { $sh = $sh.GroupItems([int]$parts[$i]) }
  $r = $sh.TextFrame.TextRange.Characters($g.s, $g.n)
  $res += @{ m = $g.m; l = $r.BoundLeft; t = $r.BoundTop; w = $r.BoundWidth; h = $r.BoundHeight; rot = $sh.Rotation }
}
foreach ($p in $open.Values) { $p.Close() }
$pp.Quit()
$res | ConvertTo-Json -Depth 4 | Out-File -Encoding utf8 $out
