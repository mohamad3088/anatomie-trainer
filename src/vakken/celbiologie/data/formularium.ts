// Overgenomen van het formularium Celbiologie 2024.
export type Regel = { naam?: string; tex?: string; tekst?: string }
export const FORMULARIUM: { titel: string; regels: Regel[] }[] = [
  {
    titel: 'Constanten',
    regels: [
      { tex: String.raw`R = 8{,}315\ \mathrm{J/(mol\cdot K)} \qquad F = 96\,500\ \mathrm{C/mol}` },
      { tex: String.raw`e = 1{,}602\cdot10^{-19}\ \mathrm{C} \qquad N_A = 6{,}022\cdot10^{23}\ \mathrm{mol^{-1}}` },
      { tex: String.raw`e^{1}=2{,}72\quad e^{2}=7{,}39\quad e^{-1}=0{,}37\quad e^{-2}=0{,}14` },
    ],
  },
  {
    titel: 'Diffusie en osmose',
    regels: [
      { naam: 'Random walk (1, 2, 3 dimensies)', tex: String.raw`d_{rms}=\sqrt{2Dt}\quad \sqrt{4Dt}\quad \sqrt{6Dt}` },
      { naam: 'Binomiaalverdeling', tex: String.raw`P[X=k]=\binom{n}{k}p^k q^{n-k}` },
      { naam: 'Eerste wet van Fick', tex: String.raw`J=-D\frac{dC}{dx}` },
      { naam: 'Flux over een membraan', tex: String.raw`J=-P\,(C_i-C_o)\qquad P=\frac{D\beta}{\Delta x}` },
      { naam: 'Verdwijnen van een gradiënt', tex: String.raw`\Delta C(t)=\Delta C(0)\,e^{-t/\tau}\qquad \tau=\frac{V_{cel}}{A_{cel}P}` },
      { naam: 'Van ’t Hoff', tex: String.raw`\Delta\pi=RT\,\Delta C_{solute}` },
      { naam: 'Waterflux (Starling)', tex: String.raw`J_v=K_f(\sigma\Delta\pi-\Delta P)\qquad \sigma=1-\frac{P_{solute}}{P_{water}}` },
      { naam: 'Volumeverandering', tex: String.raw`\frac{V_{finaal}}{V_0}=\frac{C_0}{C_{nieuw}}` },
    ],
  },
  {
    titel: 'Energie, pH en buffers',
    regels: [
      { naam: 'Vrije energie van transport', tex: String.raw`\Delta G=RT\ln\frac{C_i}{C_o}+zFV_m` },
      { naam: 'Vereenvoudigd (J/mol, Vm in mV)', tex: String.raw`\Delta G\approx 6000\log\frac{C_i}{C_o}+z\cdot100\cdot V_m` },
      { naam: 'Buffercapaciteit', tex: String.raw`\beta=\frac{2{,}3\,[TB]\,[H^+]K}{([H^+]+K)^2}` },
      { naam: 'CO₂/HCO₃⁻', tex: String.raw`pH=6{,}1+\log\frac{[HCO_3^-]}{s\cdot P_{CO_2}}\qquad s=0{,}03` },
    ],
  },
  {
    titel: 'Elektrofysiologie',
    regels: [
      { naam: 'Nernst', tex: String.raw`E_X=-\frac{RT}{zF}\ln\frac{[X]_i}{[X]_o}\approx\frac{60}{z}\log\frac{[X]_o}{[X]_i}\ (\mathrm{mV})` },
      { naam: 'Ohm', tex: String.raw`\Delta V=IR=\frac{I}{G}\qquad I_X=g_X(V_m-E_X)\qquad i_X=\gamma_X(V_m-E_X)` },
      { tex: String.raw`g_X=N\cdot P_{open}\cdot\gamma_X\qquad P_{open}=\frac{t_{open}}{t_{totaal}}` },
      { naam: 'Lading en capaciteit', tex: String.raw`Q=\int I\,dt\qquad Q=V\cdot C\qquad I=C\frac{dV}{dt}` },
      { naam: 'Specifieke capaciteit', tex: String.raw`C_{spec}=0{,}01\ \mathrm{pF/\mu m^2}` },
      { naam: 'RC-circuit', tex: String.raw`V=I_TR\,(1-e^{-t/RC})` },
      { naam: 'Membraanpotentiaal', tex: String.raw`V_m=\frac{g_{Na}E_{Na}+g_KE_K+g_{Cl}E_{Cl}}{g_{Na}+g_K+g_{Cl}}` },
      { naam: 'Boltzmann', tex: String.raw`P_{open}=\frac{1}{1+e^{-(V_m-V_{1/2})/V_s}}` },
      { naam: 'Passieve voortgeleiding', tex: String.raw`\Delta V=\Delta V_0\,e^{-x/\lambda}\qquad \lambda=\sqrt{\frac{a\,\rho_m}{2\,\rho_i}}` },
      { naam: 'Bol', tex: String.raw`A=4\pi r^2\qquad V=\tfrac{4}{3}\pi r^3` },
    ],
  },
  {
    titel: 'Aminozuren',
    regels: [
      {
        tekst: 'Ala A · Arg R · Asn N · Asp D · Cys C\nGln Q · Glu E · Gly G · His H · Ile I\nLeu L · Lys K · Met M · Phe F · Pro P\nSer S · Thr T · Trp W · Tyr Y · Val V',
      },
    ],
  },
]
