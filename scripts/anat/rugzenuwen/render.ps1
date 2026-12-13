$src = "C:\Users\Hussam Maiasa\Desktop\geneeskunde\Toledo\Anatomie I_ theorie\Module 2_ De rug\Hoofdstuk 6_de RUG Zenuwstelsel"
$out = "C:\Users\Hussam Maiasa\AppData\Local\Temp\claude\s\258330169054\scratchpad\rug\render"
$pp = New-Object -ComObject PowerPoint.Application
$map = @{ "Presentatie de RUG_ cervicale zenuwen.pptx"="cerv"; "Presentatie de RUG_ inleiding zenuwstelsel_verdieping.pptx"="inl"; "Presentatie de RUG_ lumbale zenuwen.pptx"="lumb"; "Presentatie de RUG_ thoracale zenuwen.pptx"="thor" }
foreach ($k in $map.Keys) {
  $p = $pp.Presentations.Open("$src\$k", $true, $false, $false)
  $i = 0
  foreach ($s in $p.Slides) { $i++; $s.Export(("$out\{0}_{1:d2}.png" -f $map[$k], $i), "PNG", 1920, 1080) }
  $p.Close()
}
$pp.Quit()
