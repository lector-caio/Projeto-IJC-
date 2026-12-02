#!/usr/bin/env python3
"""
Gera capas vetorias 16:9 exclusivas em SVG (560x315) para os carrosséis
da Vitrine Lector Definitiva, usando estritamente as cores oficiais da Lector:
#00204D / #041433 / #08204D / #F66B0A / #FF7A1A / #2563EB.
"""
from pathlib import Path

OUT = Path("/Users/suportelector/Vitrine nova/Fluxo Vitrine/public/images/lector-nova/capas")
OUT.mkdir(parents=True, exist_ok=True)

COMMON_DEFS = """
  <linearGradient id="bgNavy" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#020B1F"/>
    <stop offset="55%" stop-color="#041433"/>
    <stop offset="100%" stop-color="#0A2352"/>
  </linearGradient>
  <linearGradient id="orangeGrad" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#FF9336"/>
    <stop offset="100%" stop-color="#F66B0A"/>
  </linearGradient>
  <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#60A5FA"/>
    <stop offset="100%" stop-color="#2563EB"/>
  </linearGradient>
  <radialGradient id="glowO" cx="0.82" cy="0.24" r="0.65">
    <stop offset="0%" stop-color="#F66B0A" stop-opacity="0.38"/>
    <stop offset="60%" stop-color="#F66B0A" stop-opacity="0.06"/>
    <stop offset="100%" stop-color="#041433" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowB" cx="0.2" cy="0.85" r="0.7">
    <stop offset="0%" stop-color="#2563EB" stop-opacity="0.34"/>
    <stop offset="100%" stop-color="#041433" stop-opacity="0"/>
  </radialGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#60A5FA" stroke-opacity="0.065" stroke-width="1"/>
  </pattern>
  <filter id="blurSoft"><feGaussianBlur stdDeviation="14"/></filter>
"""

def svg_wrap(filename: str, badge: str, art: str, accent: str = "orange"):
    glow = "glowO" if accent == "orange" else "glowB"
    pill_bg = "rgba(246,107,10,0.16)" if accent == "orange" else "rgba(37,99,235,0.18)"
    pill_stroke = "#FF7A1A" if accent == "orange" else "#60A5FA"
    pill_text = "#FFB076" if accent == "orange" else "#93C5FD"
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 315" width="560" height="315">
  <defs>{COMMON_DEFS}</defs>
  <rect width="560" height="315" fill="url(#bgNavy)"/>
  <rect width="560" height="315" fill="url(#grid)"/>
  <rect width="560" height="315" fill="url(#{glow})"/>
  <rect width="560" height="315" fill="url(#glowB)" opacity="0.5"/>
  {art}
  <g transform="translate(28 28)">
    <rect x="0" y="0" width="{max(130, len(badge)*7.8 + 28)}" height="28" rx="14" fill="{pill_bg}" stroke="{pill_stroke}" stroke-opacity="0.55" stroke-width="1"/>
    <circle cx="14" cy="14" r="3.5" fill="{pill_stroke}"/>
    <text x="26" y="18.5" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="11" font-weight="700" letter-spacing="1.4" fill="{pill_text}">{badge}</text>
  </g>
</svg>
"""
    (OUT / filename).write_text(svg, encoding="utf-8")

# 1. LMS & Trilhas com QR Code
svg_wrap("capa-lms-trilhas.svg", "LMS & TRILHAS", """
  <circle cx="430" cy="158" r="105" fill="none" stroke="#2563EB" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="6 8"/>
  <circle cx="430" cy="158" r="78" fill="none" stroke="#F66B0A" stroke-opacity="0.45" stroke-width="2"/>
  <g transform="translate(320 72)">
    <rect x="0" y="0" width="204" height="172" rx="18" fill="#081C42" stroke="#2A4C8F" stroke-width="1.5"/>
    <rect x="18" y="20" width="110" height="10" rx="5" fill="#FFFFFF" fill-opacity="0.88"/>
    <rect x="18" y="38" width="76" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.55"/>
    <path d="M18 76 H186" stroke="#1E3A6E" stroke-width="1"/>
    <circle cx="30" cy="100" r="10" fill="url(#orangeGrad)"/>
    <path d="M25.5 100l3 3 6-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="50" y="94" width="124" height="8" rx="4" fill="#E2E8F0" fill-opacity="0.75"/>
    <circle cx="30" cy="134" r="10" fill="#2563EB"/>
    <rect x="50" y="128" width="96" height="8" rx="4" fill="#A6BAD8" fill-opacity="0.5"/>
    <rect x="150" y="18" width="36" height="36" rx="8" fill="#0F2957" stroke="#F66B0A" stroke-opacity="0.6"/>
    <rect x="158" y="26" width="8" height="8" rx="1.5" fill="#FF7A1A"/>
    <rect x="170" y="26" width="8" height="8" rx="1.5" fill="#fff" fill-opacity="0.8"/>
    <rect x="158" y="38" width="8" height="8" rx="1.5" fill="#fff" fill-opacity="0.8"/>
    <rect x="170" y="38" width="8" height="8" rx="1.5" fill="#2563EB"/>
  </g>
  <path d="M40 248 C 120 248, 170 164, 320 164" fill="none" stroke="url(#orangeGrad)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="40" cy="248" r="7" fill="#FF7A1A"/>
  <circle cx="176" cy="202" r="5" fill="#60A5FA"/>
""", "orange")

# 2. IA Lector & Copiloto Lívia
svg_wrap("capa-ia-copiloto.svg", "IA LECTOR NATIVA", """
  <circle cx="410" cy="160" r="95" fill="url(#orangeGrad)" opacity="0.22" filter="url(#blurSoft)"/>
  <g transform="translate(300 66)">
    <circle cx="115" cy="94" r="78" fill="none" stroke="url(#orangeGrad)" stroke-width="2.5" opacity="0.85"/>
    <circle cx="115" cy="94" r="56" fill="none" stroke="#60A5FA" stroke-width="1.5" stroke-dasharray="10 6" opacity="0.75"/>
    <circle cx="115" cy="94" r="34" fill="#081C42" stroke="#FF7A1A" stroke-width="2"/>
    <path d="M115 72 L121 88 L137 94 L121 100 L115 116 L109 100 L93 94 L109 88 Z" fill="url(#orangeGrad)"/>
    <circle cx="185" cy="54" r="14" fill="#0F2D6B" stroke="#60A5FA" stroke-width="1.5"/>
    <circle cx="185" cy="54" r="5" fill="#60A5FA"/>
    <circle cx="52" cy="144" r="12" fill="#0F2D6B" stroke="#FF7A1A" stroke-width="1.5"/>
    <circle cx="52" cy="144" r="4.5" fill="#FF7A1A"/>
  </g>
  <g transform="translate(34 112)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)"/>
    <rect x="16" y="16" width="128" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="16" y="34" width="172" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.55"/>
    <rect x="0" y="74" width="190" height="58" rx="14" fill="rgba(246,107,10,0.12)" stroke="#F66B0A" stroke-opacity="0.48"/>
    <rect x="16" y="90" width="96" height="8" rx="4" fill="#FFB076"/>
    <rect x="16" y="108" width="144" height="7" rx="3.5" fill="#FFFFFF" fill-opacity="0.7"/>
  </g>
""", "orange")

# 3. Webconferência Nativa Integrada
svg_wrap("capa-webconf-nativa.svg", "WEBCONFERÊNCIA", """
  <g transform="translate(274 62)">
    <rect x="0" y="0" width="248" height="190" rx="20" fill="#07193B" stroke="#284A87" stroke-width="1.5"/>
    <rect x="14" y="14" width="220" height="122" rx="12" fill="#0D2659"/>
    <circle cx="124" cy="70" r="24" fill="url(#blueGrad)" opacity="0.25"/>
    <polygon points="116,58 116,84 139,71" fill="#FFFFFF"/>
    <rect x="24" y="24" width="66" height="22" rx="11" fill="#EF4444" fill-opacity="0.9"/>
    <circle cx="36" cy="35" r="3.5" fill="#fff"/>
    <text x="45" y="39" font-family="Plus Jakarta Sans, Arial" font-size="10" font-weight="700" fill="#fff">AO VIVO</text>
    <rect x="14" y="148" width="64" height="26" rx="8" fill="#102C61" stroke="#3B82F6" stroke-opacity="0.4"/>
    <rect x="86" y="148" width="64" height="26" rx="8" fill="#102C61" stroke="#3B82F6" stroke-opacity="0.4"/>
    <rect x="158" y="148" width="76" height="26" rx="8" fill="url(#orangeGrad)"/>
  </g>
  <g transform="translate(32 108)">
    <rect x="0" y="0" width="212" height="142" rx="16" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="18" y="22" width="110" height="9" rx="4.5" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="18" y="42" width="164" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.5"/>
    <rect x="18" y="68" width="176" height="24" rx="12" fill="rgba(37,99,235,0.22)" stroke="#60A5FA" stroke-opacity="0.45"/>
    <rect x="30" y="76.5" width="120" height="7" rx="3.5" fill="#93C5FD"/>
    <rect x="18" y="102" width="150" height="24" rx="12" fill="rgba(246,107,10,0.18)" stroke="#FF7A1A" stroke-opacity="0.45"/>
    <rect x="30" y="110.5" width="96" height="7" rx="3.5" fill="#FFB076"/>
  </g>
""", "blue")

# 4. Estúdio de Autoria & SCORM
svg_wrap("capa-autoria-scorm.svg", "AUTORIA & SCORM", """
  <g transform="translate(278 66)">
    <rect x="28" y="-12" width="196" height="196" rx="22" fill="#0B2352" stroke="#1E3F7D" opacity="0.6" transform="rotate(6 126 86)"/>
    <rect x="16" y="6" width="214" height="184" rx="20" fill="#081C44" stroke="#2D559E" stroke-width="1.5"/>
    <rect x="34" y="28" width="84" height="58" rx="12" fill="#133372" stroke="#60A5FA" stroke-opacity="0.5"/>
    <rect x="130" y="28" width="82" height="58" rx="12" fill="rgba(246,107,10,0.18)" stroke="#F66B0A" stroke-opacity="0.65"/>
    <rect x="34" y="98" width="178" height="36" rx="10" fill="#0E2A61"/>
    <rect x="34" y="146" width="120" height="22" rx="11" fill="url(#orangeGrad)"/>
  </g>
  <g transform="translate(34 116)">
    <circle cx="28" cy="28" r="28" fill="rgba(246,107,10,0.16)" stroke="#F66B0A" stroke-width="1.5"/>
    <rect x="18" y="20" width="20" height="16" rx="3" fill="none" stroke="#FF7A1A" stroke-width="2"/>
    <path d="M10 88 H210 M10 108 H172 M10 128 H142" stroke="#93C5FD" stroke-opacity="0.45" stroke-width="6" stroke-linecap="round"/>
  </g>
""", "orange")

# 5. Rede Social & Gamificação
svg_wrap("capa-rede-gamificacao.svg", "COMUNIDADE & PONTOS", """
  <g transform="translate(300 58)">
    <path d="M110 24 L158 52 V108 L110 136 L62 108 V52 Z" fill="#0D2554" stroke="url(#orangeGrad)" stroke-width="2.5"/>
    <path d="M110 52 L119 72 L141 75 L125 90 L129 112 L110 101 L91 112 L95 90 L79 75 L101 72 Z" fill="url(#orangeGrad)"/>
    <circle cx="34" cy="148" r="24" fill="#091D45" stroke="#60A5FA" stroke-width="1.5"/>
    <rect x="70" y="140" width="144" height="32" rx="16" fill="#091D45" stroke="#2D559E" stroke-width="1.5"/>
    <rect x="86" y="152" width="88" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="182" y="150" width="22" height="12" rx="6" fill="#F66B0A"/>
  </g>
  <g transform="translate(32 104)">
    <rect x="0" y="0" width="220" height="44" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="24" cy="22" r="10" fill="url(#blueGrad)"/>
    <rect x="44" y="16" width="120" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.8"/>
    <rect x="0" y="58" width="220" height="44" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="24" cy="80" r="10" fill="url(#orangeGrad)"/>
    <rect x="44" y="74" width="140" height="8" rx="4" fill="#FFB076"/>
    <rect x="0" y="116" width="220" height="44" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="24" cy="138" r="10" fill="#60A5FA"/>
    <rect x="44" y="132" width="104" height="8" rx="4" fill="#E2E8F0" fill-opacity="0.7"/>
  </g>
""", "blue")

# 6. Gestão de Talentos & Matriz PDI
svg_wrap("capa-talentos-pdi.svg", "TALENTOS & PDI", """
  <g transform="translate(290 54)">
    <circle cx="118" cy="108" r="88" fill="none" stroke="#1E3F7D" stroke-width="1"/>
    <circle cx="118" cy="108" r="62" fill="none" stroke="#1E3F7D" stroke-width="1"/>
    <circle cx="118" cy="108" r="36" fill="none" stroke="#1E3F7D" stroke-width="1"/>
    <polygon points="118,28 192,84 166,170 72,162 46,84" fill="rgba(37,99,235,0.22)" stroke="#60A5FA" stroke-width="2"/>
    <polygon points="118,46 174,94 148,154 88,144 68,94" fill="rgba(246,107,10,0.24)" stroke="#FF7A1A" stroke-width="2"/>
    <circle cx="118" cy="46" r="5" fill="#FF7A1A"/>
    <circle cx="174" cy="94" r="5" fill="#FF7A1A"/>
    <circle cx="148" cy="154" r="5" fill="#FF7A1A"/>
  </g>
  <g transform="translate(34 114)">
    <rect x="0" y="0" width="204" height="12" rx="6" fill="#0B224D"/>
    <rect x="0" y="0" width="166" height="12" rx="6" fill="url(#orangeGrad)"/>
    <rect x="0" y="34" width="204" height="12" rx="6" fill="#0B224D"/>
    <rect x="0" y="34" width="136" height="12" rx="6" fill="url(#blueGrad)"/>
    <rect x="0" y="68" width="204" height="12" rx="6" fill="#0B224D"/>
    <rect x="0" y="68" width="184" height="12" rx="6" fill="url(#orangeGrad)"/>
    <rect x="0" y="102" width="204" height="12" rx="6" fill="#0B224D"/>
    <rect x="0" y="102" width="112" height="12" rx="6" fill="url(#blueGrad)"/>
  </g>
""", "orange")

# 7. Compliance NR-1 & LGPD
svg_wrap("capa-compliance-nr1.svg", "NR-1 & SEGURANÇA LGPD", """
  <g transform="translate(332 54)">
    <path d="M96 14 L172 44 V104 C172 154 138 190 96 208 C54 190 20 154 20 104 V44 Z" fill="#07193B" stroke="url(#blueGrad)" stroke-width="2.5"/>
    <path d="M96 34 L152 56 V102 C152 140 126 168 96 184 C66 168 40 140 40 102 V56 Z" fill="rgba(37,99,235,0.16)" stroke="#FF7A1A" stroke-opacity="0.65" stroke-width="1.5"/>
    <path d="M74 106 L90 122 L124 84" fill="none" stroke="#FF7A1A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g transform="translate(32 108)">
    <rect x="0" y="0" width="240" height="40" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="16" y="16" width="144" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="0" y="54" width="240" height="40" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="16" y="70" width="118" height="8" rx="4" fill="#93C5FD"/>
    <rect x="0" y="108" width="240" height="40" rx="12" fill="rgba(246,107,10,0.12)" stroke="#F66B0A" stroke-opacity="0.45"/>
    <rect x="16" y="124" width="160" height="8" rx="4" fill="#FFB076"/>
  </g>
""", "blue")

# 8. Copiloto de Vendas
svg_wrap("capa-copiloto-vendas.svg", "COPILOTO DE VENDAS", """
  <g transform="translate(274 72)">
    <rect x="0" y="0" width="244" height="174" rx="20" fill="#081C44" stroke="#284A87" stroke-width="1.5"/>
    <path d="M26 130 L74 96 L118 112 L170 58 L216 34" fill="none" stroke="url(#orangeGrad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M26 130 L74 96 L118 112 L170 58 L216 34 V146 H26 Z" fill="url(#orangeGrad)" opacity="0.16"/>
    <circle cx="170" cy="58" r="6" fill="#FF7A1A" stroke="#fff" stroke-width="2"/>
    <circle cx="216" cy="34" r="7" fill="#FF7A1A" stroke="#fff" stroke-width="2"/>
  </g>
  <g transform="translate(32 108)">
    <rect x="0" y="0" width="208" height="70" rx="16" fill="rgba(246,107,10,0.12)" stroke="#FF7A1A" stroke-opacity="0.48"/>
    <text x="20" y="34" font-family="Outfit, Plus Jakarta Sans, Arial" font-size="28" font-weight="800" fill="#FFFFFF">-65%</text>
    <text x="20" y="54" font-family="Plus Jakarta Sans, Arial" font-size="11.5" font-weight="600" fill="#FFB076">Tempo de ramp-up comercial</text>
    <rect x="0" y="88" width="208" height="58" rx="16" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="18" y="106" width="128" height="8" rx="4" fill="#E2E8F0" fill-opacity="0.8"/>
    <rect x="18" y="124" width="84" height="7" rx="3.5" fill="#60A5FA"/>
  </g>
""", "orange")

# 9. Gestão de Documentos & White Label
svg_wrap("capa-documentos-wl.svg", "DOCUMENTOS & WHITE LABEL", """
  <g transform="translate(284 64)">
    <rect x="0" y="18" width="166" height="170" rx="18" fill="#091D45" stroke="#2D559E"/>
    <rect x="44" y="0" width="186" height="176" rx="18" fill="#0C2657" stroke="#FF7A1A" stroke-opacity="0.65" stroke-width="1.5"/>
    <rect x="64" y="24" width="100" height="10" rx="5" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="64" y="46" width="144" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.5"/>
    <rect x="64" y="64" width="132" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.5"/>
    <rect x="64" y="96" width="144" height="54" rx="12" fill="rgba(37,99,235,0.16)" stroke="#3B82F6" stroke-opacity="0.45"/>
    <circle cx="88" cy="123" r="10" fill="url(#orangeGrad)"/>
    <rect x="108" y="116" width="76" height="7" rx="3.5" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="108" y="129" width="52" height="6" rx="3" fill="#93C5FD" fill-opacity="0.7"/>
  </g>
  <g transform="translate(32 124)">
    <rect x="0" y="0" width="210" height="114" rx="18" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="34" cy="36" r="14" fill="#00204D" stroke="#F66B0A" stroke-width="3"/>
    <rect x="60" y="28" width="114" height="9" rx="4.5" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="60" y="44" width="72" height="6" rx="3" fill="#FFB076"/>
    <rect x="20" y="72" width="170" height="22" rx="11" fill="url(#blueGrad)" opacity="0.28"/>
  </g>
""", "blue")

# 10. Liderança, Vitrines & Loja de Recompensas
svg_wrap("capa-lideranca-loja.svg", "LIDERANÇA & RECOMPENSAS", """
  <g transform="translate(274 68)">
    <rect x="0" y="0" width="114" height="170" rx="18" fill="#081C44" stroke="#2D559E" stroke-width="1.5"/>
    <circle cx="57" cy="54" r="24" fill="rgba(246,107,10,0.2)" stroke="#FF7A1A" stroke-width="2"/>
    <rect x="22" y="94" width="70" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="30" y="110" width="54" height="6" rx="3" fill="#A6BAD8" fill-opacity="0.55"/>
    <rect x="20" y="132" width="74" height="22" rx="11" fill="url(#orangeGrad)"/>

    <rect x="130" y="0" width="114" height="170" rx="18" fill="#081C44" stroke="#60A5FA" stroke-opacity="0.55" stroke-width="1.5"/>
    <circle cx="187" cy="54" r="24" fill="rgba(37,99,235,0.22)" stroke="#60A5FA" stroke-width="2"/>
    <rect x="152" y="94" width="70" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="160" y="110" width="54" height="6" rx="3" fill="#A6BAD8" fill-opacity="0.55"/>
    <rect x="150" y="132" width="74" height="22" rx="11" fill="url(#blueGrad)"/>
  </g>
  <g transform="translate(32 114)">
    <rect x="0" y="0" width="208" height="130" rx="18" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
    <circle cx="32" cy="34" r="10" fill="#FF7A1A"/>
    <circle cx="60" cy="34" r="10" fill="#2563EB"/>
    <circle cx="88" cy="34" r="10" fill="#60A5FA"/>
    <rect x="20" y="64" width="166" height="9" rx="4.5" fill="#FFFFFF" fill-opacity="0.88"/>
    <rect x="20" y="84" width="128" height="7" rx="3.5" fill="#A6BAD8" fill-opacity="0.55"/>
    <rect x="20" y="104" width="90" height="7" rx="3.5" fill="#FF7A1A"/>
  </g>
""", "orange")

print(f"Generated {len(list(OUT.glob('*.svg')))} SVG covers in {OUT}")
