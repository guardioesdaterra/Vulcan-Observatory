#!/usr/bin/env python3
"""Build public/data/captions.json from corrected PT-BR texts and measured word timings.

Timing source: res.json (per clip: audio-ASR word list and, for prefixes of the clip audio cut every 3 s,
how many of those words were already spoken). Words are placed by linear interpolation between measurements.
Text: audio ASR cross-checked with the YouTube auto-captions; [?] marks words that stayed doubtful.
"""
import json, re, sys

TEXT = {
"bg-01": "Uma história pode ser contada de muitas formas, mas qualquer objeto ou evento observado só pode ser conhecido a partir da visão de um observador. Quando observamos uma imagem refletida na água, de certa forma acreditamos naquela imagem. Sabemos que naquele momento a água captura e expressa uma outra realidade, algo que vai além da sua composição básica, a qual convencionamos chamar de H2O, ou seja, basicamente moléculas dos elementos hidrogênio e oxigênio. Mas sabemos também que as águas das diferentes fontes não são iguais.",
"bg-02": "Podemos nos perguntar que tipo de imagem ou informação essas águas profundas estão transmitindo. Que história elas estão contando? Quem são os personagens? Qual é o enredo? Quem está ouvindo ou vendo? Essa é uma jornada em busca dessa história da Terra contada pela água. Mas essa história é muito grande, praticamente insondável. Então seremos modestos. Nossa visão é parcial, limitada. Faremos escolhas arbitrárias e falaremos apenas de uns poucos lugares, pinçando [?] datas e cenários. Assim como a água flui por diferentes",
"bg-03": "de desbravamento e ocupação de terras se entrelaça profundamente com a criação de regimes de posse e a formação de propriedade. Esse processo é ancorado na escrita, materializado nas escrituras de terra. É fascinante pensar que, em nossa sociedade, um pedaço de terra só passa a pertencer a alguém através de um registro escrito, um papel assinado por autoridades, mesmo na era dos documentos digitais. Com a escrita, buscamos a perfeição na organização. A ocupação e o uso da terra transformam o espaço físico em algo virtual, representado por documentos como escritura",
"bg-04": "Este é o Parque Estadual de Águas da Prata, outrora conhecido simplesmente como Bosque de Águas da Prata. Na verdade, é assim que moradores e visitantes se referem ao local, ponto de parada quase obrigatória para turistas e viajantes em geral. Uma das principais ameaças que pairam sobre este local, considerado talvez o mais emblemático de Águas da Prata, é",
"bg-05": "Já sabemos que a exploração comercial de urânio em Águas da Prata teria o potencial para destruir totalmente aquilo que hoje conhecemos como Águas da Prata. Mas o que aconteceu com Caldas, nossa cidade irmã e vizinha, palco de primeira exploração desse tipo no Brasil? Boa noite a todos. Saudações sustentáveis. Essa live é um projeto da Ação Antinuclear e dessa articulação antinuclear da Rede Brasileira de Justiça Ambiental. Para quem está acompanhando essa pauta aqui no Planalto de Poços de Caldas, muito importante essa oportunidade. Inicialmente, nós já disponibilizamos um material sobre o ciclo da exploração de 72 até 95 no Planalto de Caldas, particularmente o",
"bg-06": "Passivos ambientais e sociais. Aqui um ponto importante que as próximas gerações deverão estar falando, eu estou colocando no futuro, porque não é uma coisa simples de ser solucionada. A destruição ambiental e a violação dos direitos humanos dos moradores. E já a área da UDC, da Unidade de Descomissionamento, é uma área muito grande, e aí tem lá sólido, tem os recursos hídricos, a chuva que precipita ali, então tem todo aquele processo de bombeamento diário [?] que é feito lá hoje na planta. Se me perguntarem qual é a principal atividade lá, é bombeamento de água. Isso, para quem conhece lá, percebe o tanto que a água é movimentada de um lado para o outro. Os problemas atuais, eu já disse no começo, são as 12 [?] de armazenamento lá",
"bg-07": "disso também, quando a gente pensa em todo esse material radioativo, em todo o histórico que vem de longa data, e que a gente enxerga grandes dificuldades de isso ser solucionado e começar a partir de algum lugar, de efetivamente haver mudanças. Eu morei quatro anos no município de Caldas. Hoje eu estou aqui em São José do Rio Pardo [?], que é bem próximo, uma cidade também afetada pela INB. Então já estou aqui trazendo, tentando buscar mais pessoas dessa região também para fazer parte desse movimento. A gente está falando de um material que vai se espalhar pelo Brasil todo, como é de conhecimento de todo mundo, podendo se espalhar para fora do país, caso haja mesmo um rompimento da barragem.",
"bg-08": "metros da INB, poucos metros mesmo. E mesmo assim elas não acreditam. Algumas acreditam cegamente que a INB está sendo honesta, que não há risco. Tem pessoas que nadam no rio que passa na lateral ali, que eles falam que a água não contém radioatividade, e defendem que elas não correm risco. E em alguns municípios a gente fez pesquisas também, no bairro São Pedro, Laranjeiras, nos distritos. Esses distritos que estão longe da cidade, eles não sabiam nem do que está acontecendo. E, infelizmente, a maior parte, quando a gente situava eles da situação, eles descreditavam, não acreditavam que isso possa acontecer, nem que eles já estão expostos à radioatividade.",
"bg-09": "e buscar soluções coletivas. Acho que muitas pessoas, talvez a maioria, sabem que Águas da Prata é conhecida por ter a Fonte Vilela, que é uma das águas mais radioativas naturalmente na fonte, e isso está na raiz da importância histórica e cultural da cidade. E a gente está muito preocupado com duas coisas. Por um lado, essa questão da barragem, toda essa polêmica, essa fragilidade de dados, de transparência etc. E, por outro lado, também a questão da própria mineração em si, porque a gente vê o governo tentando voltar com a exploração de urânio, construção de novas usinas. A gente sabe que tem",
"bg-10": "posso buscar depois e passarei para o grupo. Agradeço a participação, muito obrigado. O que hoje entendemos como município de Águas da Prata é esta faixa ocidental da borda da cratera vulcânica. Enquanto Poços de Caldas está mais ao norte desta grande elevação circular, Andradas está mais ao sul, e Caldas ocupa a maior parte da área central, além de certa porção oriental, onde está seu centro urbano. Toda esta região foi palco de intensas disputas territoriais, não apenas aquelas entre paulistas e mineiros, mais comumente citadas no contexto da Revolução de 32. As disputas envolvendo o marco",
"bg-11": "item um aqui, falhas no protocolo de controle, problemas no controle de segurança e na proteção radiológica dos trabalhadores e da população local. Aqui o nosso colega, que vai falar em seguida, vai explorar melhor esse ponto. Segurança de barragem de uso múltiplo, item dois. Barragem de rejeito radioativo e seus usos múltiplos na região de Caldas, risco de sobrecarga nas barragens com água além do nível máximo. Ou seja, ali tem barragem de sólido, assoreada, algumas de uso múltiplo, que estão nas cabeceiras tanto de Caldas quanto de Poços de Caldas, que basicamente são os recursos hídricos, os nossos rios. O seu efluente é entregue de acordo com a própria INB, dentro da Conama 357, ou seja, é tratado, mas de todo modo é sabido, como já foi dito, de uma contaminação subterrânea lá, denominada uma pluma. Já no item três, a zona de autossalvamento. Qual é o conceito da zona de autossalvamento? As medidas preventivas e o",
}
SPEECH_START = {"bg-04": 19.5}

def mono(pts, nwords, start):
    """Longest non-decreasing subsequence of (t, n) measurements, ignoring n=0 and spikes."""
    pts = [(t, n) for t, n in pts if n > 0]
    best = [1] * len(pts); prev = [-1] * len(pts)
    for i in range(len(pts)):
        for j in range(i):
            if pts[j][1] <= pts[i][1] and best[j] + 1 > best[i]:
                best[i] = best[j] + 1; prev[i] = j
    if not pts: return [(start, 0), (45, nwords)]
    i = max(range(len(pts)), key=lambda k: best[k]); out = []
    while i >= 0: out.append(pts[i]); i = prev[i]
    out.reverse(); return [(start, 0)] + out

def time_of(curve, n):
    for (t0, n0), (t1, n1) in zip(curve, curve[1:]):
        if n0 <= n <= n1:
            return t0 if n1 == n0 else t0 + (t1 - t0) * (n - n0) / (n1 - n0)
    return curve[-1][0]

def chunks(text, maxw=13):
    text = text.replace("[?]", "\u27e6")
    parts = re.findall(r"[^.?!,;]+[.?!,;]?\s*", text)
    out, cur = [], ""
    for p in parts:
        p = p.strip()
        if not p: continue
        if cur and len((cur + " " + p).split()) > maxw:
            out.append(cur); cur = p
        else:
            cur = (cur + " " + p).strip()
        if cur.endswith(("?", ".", "!")) and len(cur.split()) >= 6:
            out.append(cur); cur = ""
    if cur: out.append(cur)
    return [o.replace("\u27e6", "[?]") for o in out]

def build(res):
    caps = {}
    for k, text in TEXT.items():
        r = res[k]; nw = len(r["full"]); dur = 60.0 if k == "bg-11" else 45.0
        curve = mono([tuple(p) for p in r["pts"]], nw, SPEECH_START.get(k, 0.0))
        curve = curve + [(dur, nw)] if curve[-1][0] < dur else curve
        cs = chunks(text); total = sum(len(re.sub(r"\[\?\]", "", c).split()) for c in cs)
        rows, acc = [], 0
        for c in cs:
            w = len(re.sub(r"\[\?\]", "", c).split())
            a = time_of(curve, nw * acc / total); b = time_of(curve, nw * (acc + w) / total)
            acc += w; rows.append([a, b, c])
        for i in range(len(rows) - 1): rows[i][1] = rows[i + 1][0]   # no flicker gaps inside speech
        rows[-1][1] = dur
        caps[k] = [[round(a, 1), round(b, 1), c] for a, b, c in rows if b > a]
    return caps

if __name__ == "__main__":
    res = json.load(open(sys.argv[1]))
    caps = build(res)
    json.dump(caps, open("public/data/captions.json", "w"), ensure_ascii=False, separators=(",", ":"))
    for k, v in caps.items():
        print("##", k)
        for a, b, c in v: print(a, b, c)
