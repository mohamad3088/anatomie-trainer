param([string]$out)
$src = "C:\Users\Hussam Maiasa\Desktop\geneeskunde\Toledo\Anatomie I_ theorie\Module 2_ De rug\Hoofdstuk 6_de RUG Zenuwstelsel"
$decks = [ordered]@{ "inl"="Presentatie de RUG_ inleiding zenuwstelsel_verdieping.pptx"; "cerv"="Presentatie de RUG_ cervicale zenuwen.pptx"; "thor"="Presentatie de RUG_ thoracale zenuwen.pptx"; "lumb"="Presentatie de RUG_ lumbale zenuwen.pptx" }
$pp = New-Object -ComObject PowerPoint.Application
$res = @()
function Do-Shape($sh, $deck, $si, $path) {
  if ($sh.Type -eq 6) { $g = 0; foreach ($it in $sh.GroupItems) { $g++; Do-Shape $it $deck $si "$path.$g" }; return }
  if (-not $sh.HasTextFrame) { return }
  $tr = $sh.TextFrame.TextRange
  if ($tr.Text.Trim().Length -eq 0) { return }
  $isTitle = $false
  try { if ($sh.Type -eq 14) { $pt = $sh.PlaceholderFormat.Type; if ($pt -eq 1 -or $pt -eq 3) { $isTitle = $true } } } catch {}
  $paras = @()
  for ($p = 1; $p -le $tr.Paragraphs().Count; $p++) {
    $pa = $tr.Paragraphs($p)
    $runs = @(); for ($r = 1; $r -le $pa.Runs().Count; $r++) { $ru = $pa.Runs($r); $runs += ,@($ru.Start, $ru.Length, [int]$ru.Font.Bold, $ru.Text) }
    $lines = @(); for ($l = 1; $l -le $pa.Lines().Count; $l++) { $li = $pa.Lines($l); $lines += ,@($li.Start, $li.Length, $li.BoundLeft, $li.BoundTop, $li.BoundWidth, $li.BoundHeight) }
    $paras += @{ text = $pa.Text; start = $pa.Start; indent = $pa.IndentLevel; runs = $runs; lines = $lines; size = $pa.Font.Size }
  }
  $script:res += @{ deck = $deck; slide = $si; path = $path; title = $isTitle; paras = $paras }
}
foreach ($k in $decks.Keys) {
  $p = $pp.Presentations.Open("$src\$($decks[$k])", $true, $false, $false)
  $si = 0
  foreach ($s in $p.Slides) { $si++; $n = 0; foreach ($sh in $s.Shapes) { $n++; Do-Shape $sh $k $si "$n" } }
  $p.Close()
}
$pp.Quit()
$res | ConvertTo-Json -Depth 8 | Out-File -Encoding utf8 $out
