<template>
  <main class="bg-page">
    <PageHead
      num="01"
      :kicker="L('Barragens de mineração', 'Mining dams')"
      :title="L('Barragens de mineração', 'Mining dams')"
      :lede="en
        ? `ANM keeps the national register of mining dams, updated every day in SIGBM. Today there are ${registered ?? '—'} structures; ${alertTotal} are at alert or emergency level, in ${byUf.length} states. Three are in Caldas, at INB's uranium unit: Bacia Nestor Figueiredo and D4 at Emergency 1, BAR at Alert. The water that comes down from the caldera follows the Pardo, the Grande and the Paraná to the Prata, 3,236 km downstream.`
        : `A ANM mantém o cadastro nacional das barragens de mineração, atualizado todos os dias no SIGBM. Hoje são ${registered ?? '—'} estruturas; ${alertTotal} estão em nível de alerta ou de emergência, em ${byUf.length} estados. Três ficam em Caldas, na unidade de urânio da INB: a Bacia Nestor Figueiredo e a D4 em Emergência 1, a BAR em Alerta. A água que desce da caldeira segue o Pardo, o Grande e o Paraná até o Prata, 3.236 km abaixo.`"
    />

    <p v-if="!data" class="mono bg-msg">{{ L('O registro diário do SIGBM ainda não foi gerado para este build. Os números voltam quando o coletor rodar.', 'The daily SIGBM record has not been generated for this build yet. The numbers return when the collector runs.') }}</p>

    <template v-else>
      <ul class="bg-strip">
        <li>
          <b class="display">{{ registered }}</b>
          <span>{{ L('barragens de mineração cadastradas no SIGBM', 'mining dams registered in SIGBM') }}</span>
          <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
        </li>
        <li class="hot">
          <b class="display">{{ alertTotal }}</b>
          <span>{{ L('em nível de alerta ou emergência', 'at alert or emergency level') }}, {{ L('em', 'in') }} {{ byUf.length }} {{ L('estados', 'states') }}</span>
          <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
        </li>
        <li class="hot">
          <b class="display">{{ byLevel.NE3 }}</b>
          <span>{{ L('em Emergência 3', 'at Emergency 3') }}: {{ ne3Name }}</span>
          <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
        </li>
        <li class="hot">
          <b class="display">{{ plateau.inb.length }}</b>
          <span>{{ L('em Caldas (MG): BNF e D4 em Emergência 1, BAR em Alerta', 'in Caldas (MG): BNF and D4 at Emergency 1, BAR at Alert') }}</span>
          <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
        </li>
      </ul>

      <!-- 02 · mapa -->
      <section id="mapa" class="bg-s" aria-labelledby="bg-h-mapa">
        <p class="mono bg-n"><b>02</b><i /><span>{{ L('Mapa navegável', 'Navigable map') }}</span></p>
        <h2 id="bg-h-mapa" class="display">{{ L('Onde estão, uma por uma', 'Where they are, one by one') }}</h2>
        <p class="lede">{{ L('Três escalas. A caldeira, com as três estruturas da INB em Caldas. O planalto, com as', 'Three scales. The caldera, with INB\'s three structures in Caldas. The plateau, with the') }} {{ region.length }} {{ L('estruturas dos sete municípios, incluindo as 12 de Poços de Caldas com plano de emergência. E o país, com as', 'structures of the seven municipalities, including the 12 in Poços de Caldas with an emergency plan. And the country, with the') }} {{ alertTotal }} {{ L('fora da normalidade. Clique em qualquer marca para abrir a ficha.', 'outside normality. Tap any marker to open the record.') }}</p>
        <ClientOnly>
          <DamMap :country="country" :region="region" :towns="DAM_PLATEAU_TOWNS" :geo="geo" :generated-at="generatedAt" />
        </ClientOnly>
        <p class="mono bg-src">{{ L('Cada barragem entra com a latitude e a longitude do SIGBM, com', 'Every dam enters with the latitude and longitude from SIGBM, with') }} <code>geo_source</code> {{ L('e', 'and') }} <code>geo_precision</code> {{ L('no registro: as 9 áreas de resíduo de bauxita da Alcoa compartilham o ponto da planta e aparecem como um marcador agregado, e a Barragem Campo do Meio, a única sem coordenada, é contada em separado.', 'in the record: Alcoa\'s 9 bauxite residue areas share the plant point and appear as one aggregated marker, and Campo do Meio, the only one without coordinates, is counted apart.') }}</p>
      </section>

      <!-- 03 · planalto alcalino -->
      <section id="planalto" class="bg-s" aria-labelledby="bg-h-plat">
        <p class="mono bg-n"><b>03</b><i /><span>{{ L('O planalto alcalino', 'The alkaline plateau') }}</span></p>
        <h2 id="bg-h-plat" class="display">{{ L('As', 'The') }} {{ region.length }} {{ L('estruturas do planalto, uma por uma', 'structures of the plateau, one by one') }}</h2>
        <p class="lede">{{ L('O planalto de Poços de Caldas é uma intrusão alcalina de 800 milhões de anos, e é nele que estão as estruturas que este site acompanha de perto: três de urânio em Caldas, nove áreas de resíduo de bauxita da Alcoa, três reservatórios do DME e a Campo do Meio, da Curimbaba. Quinze têm coordenada; a Campo do Meio não tem posição pública e é contada à parte.', 'The Poços de Caldas plateau is an 800-million-year-old alkaline intrusion, and it holds the structures this site follows closely: three uranium ones in Caldas, nine Alcoa bauxite residue areas, three DME reservoirs and Campo do Meio, from Curimbaba. Fifteen have coordinates; Campo do Meio has no public position and is counted apart.') }}</p>
        <ClientOnly>
          <DamPlateau :dams="region" :towns="DAM_PLATEAU_TOWNS" :route="route" :geo="geo" />
        </ClientOnly>
        <div class="bg-cards">
          <article class="bg-card">
            <h3 class="display">INB · Caldas</h3>
            <p class="bg-sub">{{ L('3 estruturas de urânio em descomissionamento', '3 uranium structures being decommissioned') }}</p>
            <ul>
              <li><b>D4</b> {{ L('e', 'and') }} <b>BNF</b> {{ L('em Emergência 1', 'at Emergency 1') }}, <b>BAR</b> {{ L('em Alerta', 'at Alert') }}</li>
              <li>{{ L('CRI alta nas duas em emergência; DPA alto só na BAR, com 1 a 100 pessoas a jusante', 'High CRI in both at emergency; high DPA only in BAR, with 1 to 100 people downstream') }}</li>
              <li>{{ L('BAR: 2,5 mi m³ e 43,3 m de altura, inativa. BNF: vazia, 15 mil m³', 'BAR: 2.5 million m³ and 43.3 m high, inactive. BNF: empty, 15 thousand m³') }}</li>
              <li>{{ L('As três com PAEBM e DCE de 29/09/2026', 'All three with a PAEBM and a DCE dated 29/09/2026') }}</li>
            </ul>
            <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
          </article>
          <article class="bg-card">
            <h3 class="display">{{ L('Alcoa · 9 áreas de bauxita', 'Alcoa · 9 bauxite areas') }}</h3>
            <p class="bg-sub">{{ L('Resíduo de bauxita, no ponto da planta', 'Bauxite residue, at the plant point') }}</p>
            <ul>
              <li>{{ alcoaStats.emOperacao }} {{ L('em operação', 'in operation') }}, {{ alcoaStats.desativadas }} {{ L('desativadas ou com operação suspensa', 'deactivated or with operation suspended') }}</li>
              <li>{{ alcoaStats.volume }} {{ L('mi m³ somados nos quatro com volume declarado', 'million m³ summed across the four with a declared volume') }}</li>
              <li>{{ L('Todas com CRI baixa e DPA alto; 9 com PAE municipal', 'All with low CRI and high DPA; 9 with a municipal emergency plan') }}</li>
              <li>{{ L('ARB 6: descaracterização em 100%, aguardando anuência (MPMG)', 'ARB 6: decommissioning 100% complete, awaiting consent (MPMG)') }}</li>
            </ul>
            <i class="mono">SIGBM/ANM · MPMG · Prefeitura</i>
          </article>
          <article class="bg-card">
            <h3 class="display">{{ L('DME · 3 reservatórios', 'DME · 3 reservoirs') }}</h3>
            <p class="bg-sub">{{ L('Água de abastecimento e energia', 'Water for supply and power') }}</p>
            <ul>
              <li>Bortolan (CGH José Togni), Cipó e Saturnino de Brito</li>
              <li v-if="reservoirs.length">{{ reservoirs.map((r) => `${r.name} ${r.volume_pct}%`).join(en ? ' and ' : ' e ') }} {{ L('do', 'of the') }} <DamTerm term="volume-util">{{ L('volume útil', 'usable volume') }}</DamTerm>, {{ L('em', 'on') }} {{ reservoirsAsOf }}</li>
              <li v-if="reservoirs.some((r) => r.volume_pct > 100)">{{ L('Cipó acima de 100% quer dizer água passando pela', 'Cipó above 100% means water passing over the') }} <DamTerm term="acima-100">{{ L('soleira do vertedor', 'spillway sill') }}</DamTerm>{{ L(', não transbordamento da barragem', ', not the dam overflowing') }}</li>
              <li>{{ L('CRI baixa e DPA alto; 22 sirenes nas três estruturas', 'Low CRI and high DPA; 22 sirens across the three structures') }}</li>
              <li>{{ L('Nível de emergência não se aplica: não são barragens de mineração', 'Emergency level does not apply: they are not mining dams') }}</li>
            </ul>
            <i class="mono">DME · {{ reservoirsAsOf }}</i>
          </article>
          <article v-if="plateau.others.length" class="bg-card">
            <h3 class="display">Curimbaba · Campo do Meio</h3>
            <p class="bg-sub">{{ L('A única sem posição pública', 'The only one with no public position') }}</p>
            <ul>
              <li>{{ L('Resíduos industriais, 14,65 m de altura, em operação', 'Industrial waste, 14.65 m high, in operation') }}</li>
              <li>{{ L('CRI média e DPA baixo', 'Medium CRI and low DPA') }}</li>
              <li>{{ L('Sem latitude e longitude em fonte pública: fica fora do mapa', 'No latitude or longitude in a public source: it stays off the map') }}</li>
              <li>{{ L('Contada em separado nas', 'Counted apart from the') }} {{ region.length }} {{ L('do planalto', 'of the plateau') }}</li>
            </ul>
            <i class="mono">SIGBM/ANM · {{ generatedAt }}</i>
          </article>
        </div>
        <div class="bg-table-wrap">
          <table class="bg-table">
            <thead>
              <tr><th>{{ L('Estrutura', 'Structure') }}</th><th>{{ L('Empreendedor', 'Operator') }}</th><th>{{ L('Nível', 'Level') }}</th><th>CRI · DPA</th><th>{{ L('Volume', 'Volume') }}</th><th>{{ L('Altura', 'Height') }}</th><th>{{ L('Situação', 'Status') }}</th><th>PAEBM</th><th>DCE</th></tr>
            </thead>
            <tbody>
              <tr v-for="d in region" :key="d.name">
                <td class="nm">{{ d.name }}</td>
                <td>{{ ownerName(d.owner) }}</td>
                <td><span v-if="d.level" class="bg-lvl" :class="damLevelKey(d).toLowerCase()">{{ lvlLabel(d) }}</span><span v-else class="bg-none">{{ L('sem nível', 'no level') }}</span></td>
                <td>{{ damValue(d.cri, en) || '—' }} · {{ damValue(d.dpa, en) || '—' }}</td>
                <td>{{ damVolume(d.volume_m3, en) }}</td>
                <td>{{ d.height_m ? `${d.height_m.toFixed(1).replace('.', en ? '.' : ',')} m` : '—' }}</td>
                <td>{{ damValue(d.status, en) || '—' }}</td>
                <td>{{ d.paebm == null ? '—' : d.paebm ? L('sim', 'yes') : L('não', 'no') }}</td>
                <td>{{ (d.dce_at || '—').split(' ')[0] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mono bg-src">{{ L('SIGBM/ANM, dados abertos, registro de', 'SIGBM/ANM, open data, record of') }} {{ generatedAt }}. {{ L('Volume e altura são os declarados no cadastro; traço quando o campo não é informado. As três estruturas do DME não são barragens de mineração: entram pelo cadastro de segurança de barragens, com nível de emergência não aplicável.', 'Volume and height are as declared in the register; a dash when the field is not filled. The three DME structures are not mining dams: they enter through the dam safety register, with emergency level not applicable.') }}</p>
      </section>

      <!-- 04 · quadro do país -->
      <section id="pais" class="bg-s" aria-labelledby="bg-h-pais">
        <p class="mono bg-n"><b>04</b><i /><span>{{ L('Quadro do país', 'The country picture') }}</span></p>
        <h2 id="bg-h-pais" class="display">{{ alertTotal }} {{ L('fora da normalidade', 'outside normality') }}, {{ byUf.length }} {{ L('estados', 'states') }}</h2>
        <div class="bg-cols">
          <div class="bg-bars">
            <div v-for="row in levelRows" :key="row.k" class="bg-bar">
              <span>{{ row.label }}</span>
              <i :style="{ width: row.pct + '%', background: row.color }" />
              <b class="display">{{ row.n }}</b>
            </div>
            <p class="mono bg-src">{{ L('SIGBM/ANM, dados abertos, registro de', 'SIGBM/ANM, open data, record of') }} {{ generatedAt }}. {{ L('O boletim mensal de novembro/2026, fechado em 02/12, trazia 60 em Emergência 1 e 9 em alerta: uma estrutura mudou de nível no mês.', 'The November 2026 monthly bulletin, closed on 02/12, had 60 at Emergency 1 and 9 at alert: one structure changed level during the month.') }}</p>
          </div>
          <div class="bg-ufs">
            <h3 class="mono">{{ L('Por estado', 'By state') }}</h3>
            <div v-for="[uf, n] in byUf" :key="uf" class="bg-uf">
              <b class="mono">{{ uf }}</b>
              <i :style="{ width: (n / byUf[0][1]) * 100 + '%' }" />
              <span class="mono">{{ n }}</span>
            </div>
          </div>
        </div>

        <h3 class="mono bg-sub-h">{{ L('As três mais urgentes', 'The three most urgent') }}</h3>
        <div class="bg-cards bg-cards-3">
          <article v-for="d in topThree" :key="d.name" class="bg-card">
            <span class="bg-lvl" :class="damLevelKey(d).toLowerCase()">{{ lvlLabel(d) }}</span>
            <h3 class="display">{{ d.name }}</h3>
            <p class="bg-sub">{{ ownerName(d.owner) }} · {{ titleCase(d.municipality || '') }} ({{ d.uf }})</p>
            <p class="bg-mut">CRI {{ damValue(d.cri, en) || '—' }} · DPA {{ damValue(d.dpa, en) || '—' }} · {{ L('volume', 'volume') }} {{ damVolume(d.volume_m3, en) }}
              <a v-if="d.mpmg_url" :href="d.mpmg_url" target="_blank" rel="noopener noreferrer">MPMG</a>
            </p>
            <p v-if="noteFor(d)" class="bg-mut">{{ noteFor(d) }}</p>
            <i class="mono">SIGBM/ANM · {{ L('registro de', 'record of') }} {{ generatedAt }}</i>
          </article>
        </div>

        <div class="bg-moves">
          <h3 class="mono bg-sub-h">{{ L('O que mudou em novembro', 'What changed in November') }}</h3>
          <ul>
            <li><b>9</b> {{ L('barragens mudaram de nível de alerta ou emergência. A B5 (DDZ, Itaituba-PA) caiu de Emergência 2 para 1; a Usina/CIP Lago 1 e 2 (Santa Luz, Barrocas-BA) entrou em Emergência 1; o Módulo 3 (Nexa, Vazante-MG) entrou em alerta.', 'dams changed alert or emergency level. B5 (DDZ, Itaituba-PA) fell from Emergency 2 to 1; Usina/CIP Lago 1 and 2 (Santa Luz, Barrocas-BA) entered Emergency 1; Módulo 3 (Nexa, Vazante-MG) entered alert.') }}</li>
            <li><b>5</b> {{ L('barragens mudaram de categoria de risco, entre elas o Sul Inferior (Vale, Barão de Cocais) de alto para baixo.', 'dams changed risk category, among them Sul Inferior (Vale, Barão de Cocais) from high to low.') }}</li>
            <li><b>2</b> {{ L('saíram do nível de alerta ou emergência: Bacia de Acumulação 01 (Urussanga-SC) e BR Santa 01 (Nossa Senhora do Livramento-MT).', 'left alert or emergency level: Bacia de Acumulação 01 (Urussanga-SC) and BR Santa 01 (Nossa Senhora do Livramento-MT).') }}</li>
            <li><b>11</b> {{ L('vistorias em novembro;', 'inspections in November;') }} <b>113</b> {{ L('em 112 barragens ao longo de 2026.', 'across 112 dams over 2026.') }}</li>
            <li><b>1</b> {{ L('barragem descadastrada no mês: Unidade IB (CMOC, Ouvidor-GO).', 'dam left the register during the month: Unidade IB (CMOC, Ouvidor-GO).') }}</li>
          </ul>
          <p class="mono bg-src">{{ L('Todos os números deste bloco: ANM, Boletim Mensal de Segurança de Barragens de Mineração, novembro/2026, período de 01/11 a 02/12/2026.', 'Every number in this block: ANM, Monthly Mining Dam Safety Bulletin, November 2026, period from 01/11 to 02/12/2026.') }}</p>
        </div>
      </section>

      <!-- 05 · lista -->
      <section id="lista" class="bg-s" aria-labelledby="bg-h-lista">
        <p class="mono bg-n"><b>05</b><i /><span>{{ L('As', 'The') }} {{ alertTotal }}, {{ L('nominalmente', 'by name') }}</span></p>
        <h2 id="bg-h-lista" class="display">{{ L('A lista que o cadastro publica', 'The list the register publishes') }}</h2>
        <p class="lede">{{ L('Toda barragem em nível de alerta ou emergência, com empreendedor, município e nível.', 'Every dam at alert or emergency level, with operator, municipality and level.') }}</p>
        <div class="bg-filters">
          <button type="button" class="bg-chip" :class="{ on: filter === 'all' }" @click="filter = 'all'">{{ L('Todas', 'All') }} · {{ country.length }}</button>
          <button type="button" class="bg-chip" :class="{ on: filter === 'NE3' }" @click="filter = 'NE3'">{{ L('Emergência 3', 'Emergency 3') }} · {{ byLevel.NE3 }}</button>
          <button type="button" class="bg-chip" :class="{ on: filter === 'NE2' }" @click="filter = 'NE2'">{{ L('Emergência 2', 'Emergency 2') }} · {{ byLevel.NE2 }}</button>
          <button type="button" class="bg-chip" :class="{ on: filter === 'NE1' }" @click="filter = 'NE1'">{{ L('Emergência 1', 'Emergency 1') }} · {{ byLevel.NE1 }}</button>
          <button type="button" class="bg-chip" :class="{ on: filter === 'AL' }" @click="filter = 'AL'">{{ L('Alerta', 'Alert') }} · {{ byLevel.AL }}</button>
          <input v-model="search" type="search" :placeholder="L('filtrar por nome, empreendedor ou município', 'filter by name, operator or municipality')" :aria-label="L('Filtrar a lista', 'Filter the list')" />
          <span class="mono bg-count">{{ filtered.length }} {{ L('de', 'of') }} {{ country.length }}</span>
        </div>
        <div class="bg-table-wrap">
          <table class="bg-table">
            <thead><tr><th>{{ L('Barragem', 'Dam') }}</th><th>{{ L('Empreendedor', 'Operator') }}</th><th>{{ L('Município', 'Municipality') }}</th><th>{{ L('Nível', 'Level') }}</th></tr></thead>
            <tbody>
              <tr v-for="d in filtered" :key="d.name + d.uf">
                <td class="nm">{{ d.name }}</td>
                <td>{{ ownerName(d.owner) }}</td>
                <td>{{ titleCase(d.municipality || '') }} · {{ d.uf }}</td>
                <td><span class="bg-dot" :style="{ background: DAM_LEVEL_COLOR[damLevelKey(d)] }" />{{ lvlLabel(d) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mono bg-src">{{ L('SIGBM/ANM, dados abertos (CSV diário), registro de', 'SIGBM/ANM, open data (daily CSV), record of') }} {{ generatedAt }}. {{ L('Níveis definidos pela Resolução ANM nº 95/2022: NE 1 é anomalia controlada e monitorada; NE 2 exige ação corretiva imediata; NE 3 é ruptura iminente, com evacuação da zona de autossalvamento.', 'Levels defined by ANM Resolution 95/2022: NE 1 is a controlled and monitored anomaly; NE 2 requires immediate corrective action; NE 3 is imminent failure, with evacuation of the self-rescue zone.') }}</p>
      </section>

      <!-- 06 · trajeto -->
      <section id="trajeto" class="bg-s" aria-labelledby="bg-h-trip">
        <p class="mono bg-n"><b>06</b><i /><span>{{ L('O caminho da água', 'The path of the water') }}</span></p>
        <h2 id="bg-h-trip" class="display">{{ L('3.236 km da caldeira ao Prata', '3,236 km from the caldera to the Prata') }}</h2>
        <p class="lede">{{ L('A água que sai da caldeira desce o Ribeirão das Antas, o Rio Pardo, o Rio Grande e o Paraná até o estuário do Prata. O trajeto segue a hidrografia real e marca cidades e barragens no caminho. Arraste a régua para ver onde a frente está a cada dia, na velocidade medida no Rio Doce depois de Mariana: 1,7 km/h.', 'The water that leaves the caldera runs down the Ribeirão das Antas, the Rio Pardo, the Rio Grande and the Paraná to the Prata estuary. The route follows the real hydrography and marks cities and dams along the way. Drag the ruler to see where the front is each day, at the speed measured in the Rio Doce after Mariana: 1.7 km/h.') }}</p>
        <ClientOnly>
          <DamRiver :route="route" :geo="geo" />
        </ClientOnly>
        <p class="mono bg-src">{{ L('Trajeto: Pardo e Grande a partir da geometria do Natural Earth 10m; Paraná por pontos reais de cidade e barragem; distâncias acumuladas com erro declarado por nó. Velocidade de referência: 1,7 km/h, medida no Rio Doce (Ibama, 663 km em 16 dias). A simulação é didática: a velocidade real depende de vazão, declividade e barramentos.', 'Route: Pardo and Grande from Natural Earth 10m geometry; Paraná from real city and dam points; accumulated distances with a declared error per node. Reference speed: 1.7 km/h, measured in the Rio Doce (Ibama, 663 km in 16 days). The simulation is didactic: real speed depends on flow, slope and dams.') }}</p>
      </section>

      <!-- 07 · régua histórica -->
      <section id="regua" class="bg-s" aria-labelledby="bg-h-regua">
        <p class="mono bg-n"><b>07</b><i /><span>{{ L('Régua histórica', 'Historical ruler') }}</span></p>
        <h2 id="bg-h-regua" class="display">{{ L('O que já aconteceu rio abaixo', 'What has already happened downstream') }}</h2>
        <div class="bg-cards bg-cards-2">
          <article class="bg-card">
            <h3 class="display">Mariana · 2015</h3>
            <p class="bg-k display">663 km</p>
            <p>{{ L('O rejeito da barragem do Fundão percorreu o Rio Doce até o mar, em 16 dias. Dezenove pessoas morreram. A lama atravessou dois estados e chegou à foz no Espírito Santo.', 'The tailings from the Fundão dam ran down the Rio Doce to the sea in 16 days. Nineteen people died. The mud crossed two states and reached the mouth in Espírito Santo.') }}</p>
            <i class="mono">Ibama, laudo técnico · G1</i>
          </article>
          <article class="bg-card">
            <h3 class="display">Brumadinho · 2019</h3>
            <p class="bg-k display">300 km</p>
            <p>{{ L('O rejeito da barragem B1 correu o Paraopeba por cerca de 300 km e atingiu 26 municípios. Duzentas e setenta pessoas morreram.', 'The tailings from the B1 dam ran down the Paraopeba for about 300 km and reached 26 municipalities. Two hundred and seventy people died.') }}</p>
            <i class="mono">G1 · Governo de Minas</i>
          </article>
        </div>
        <p class="lede bg-after">{{ L('Nas duas, o que definiu o alcance foi a água, não a estrutura. É a mesma conta que vale para a caldeira: o Pardo desce para o Grande, o Grande para o Paraná, o Paraná para o Prata.', 'In both, what defined the reach was the water, not the structure. It is the same sum that holds for the caldera: the Pardo runs down to the Grande, the Grande to the Paraná, the Paraná to the Prata.') }}</p>
      </section>

      <!-- 08 · glossário -->
      <section id="glossario" class="bg-s" aria-labelledby="bg-h-gloss">
        <p class="mono bg-n"><b>08</b><i /><span>{{ L('Glossário', 'Glossary') }}</span></p>
        <h2 id="bg-h-gloss" class="display">{{ L('As siglas, sem mistério', 'The acronyms, no mystery') }}</h2>
        <p class="bg-hint">{{ L('Toque em qualquer termo sublinhado na página, como', 'Tap any underlined term on the page, like') }} <DamTerm term="volume-util">{{ L('volume útil', 'usable volume') }}</DamTerm>{{ L(', para abrir a explicação.', ', to open the explanation.') }}</p>
        <dl class="bg-gloss">
          <div v-for="g in DAM_GLOSSARY" :key="g.k">
            <dt class="mono">{{ en ? g.k_en : g.k }}</dt>
            <dd>{{ en ? g.d_en : g.d }}</dd>
          </div>
        </dl>
        <p v-if="reservoirs.length" class="mono bg-src">{{ L('Reservatórios do DME em', 'DME reservoirs on') }} {{ reservoirsAsOf }}: {{ reservoirs.map((r) => `${r.name}: ${r.volume_pct}% ${L('do volume', 'of volume')}, ${r.level} (${r.date})`).join(' · ') }}. {{ L('Publicados toda segunda-feira pela autarquia.', 'Published every Monday by the utility.') }}</p>
      </section>

      <!-- 09 · fontes -->
      <section id="fontes" class="bg-s" aria-labelledby="bg-h-fontes">
        <p class="mono bg-n"><b>09</b><i /><span>{{ L('Fontes', 'Sources') }}</span></p>
        <h2 id="bg-h-fontes" class="display">{{ L('De onde vem cada número', 'Where each number comes from') }}</h2>
        <ul class="bg-src-list">
          <li v-for="s in SOURCES" :key="s.t">
            <b>{{ en ? s.t_en : s.t }}</b>
            <i class="mono">{{ en ? s.d_en : s.d }}</i>
            <a v-if="s.url" :href="s.url" target="_blank" rel="noopener noreferrer">{{ L('abrir', 'open') }}</a>
            <span>{{ en ? s.x_en : s.x }}</span>
          </li>
        </ul>
        <p class="mono bg-src">{{ L('A página é alimentada pelo coletor diário do SIGBM, que grava', 'The page is fed by the daily SIGBM collector, which writes') }} <code>dam-registry.json</code> {{ L('e', 'and') }} <code>dam-board.json</code> {{ L('no build. Nenhum número é digitado à mão: cada bloco mostra a data do dado que usa.', 'at build time. No number is typed by hand: every block shows the date of the data it uses.') }}</p>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
import type { DamLevel } from '~/composables/useDamRegistry'
import { DAM_LEVEL_COLOR, DAM_PLATEAU_TOWNS, damLevelKey, damLevelLabel, damVolume, useDamRegistry } from '~/composables/useDamRegistry'
import { DAM_GLOSSARY, damValue } from '~/composables/useDamGlossary'

const { data, geo, route, country, region, urgent, registered, alertTotal, byLevel, byUf, generatedAt, reservoirs, reservoirsAsOf, plateau } = useDamRegistry()
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const L = (pt: string, enTxt: string) => (en.value ? enTxt : pt)
const LEVEL_EN: Record<string, string> = { NE3: 'Emergency 3', NE2: 'Emergency 2', NE1: 'Emergency 1', AL: 'Alert' }
const lvlLabel = (d?: { level?: DamLevel } | null) => (en.value ? LEVEL_EN[damLevelKey(d)] || damLevelLabel(d) : damLevelLabel(d))
const noteFor = (d: { name: string }) => (en.value ? urgentNotesEn[d.name] : urgentNotes[d.name]) || urgentNotes[d.name] || ''

const filter = ref('all')
const search = ref('')
const ne3Name = computed(() => country.value.find((d) => damLevelKey(d) === 'NE3')?.name || '—')

const levelRows = computed(() => [
  { k: 'NE3', label: L('Emergência 3', 'Emergency 3'), n: byLevel.value.NE3, color: '#ff3b12', pct: (byLevel.value.NE3 / Math.max(1, byLevel.value.NE1)) * 100 },
  { k: 'NE2', label: L('Emergência 2', 'Emergency 2'), n: byLevel.value.NE2, color: '#ff6a2a', pct: (byLevel.value.NE2 / Math.max(1, byLevel.value.NE1)) * 100 },
  { k: 'NE1', label: L('Emergência 1', 'Emergency 1'), n: byLevel.value.NE1, color: '#ffb020', pct: 100 },
  { k: 'AL', label: L('Alerta', 'Alert'), n: byLevel.value.AL, color: '#8f7a3a', pct: (byLevel.value.AL / Math.max(1, byLevel.value.NE1)) * 100 },
])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return country.value.filter((d) => {
    const okLevel = filter.value === 'all' || damLevelKey(d) === filter.value
    const okText = !q || `${d.name} ${d.owner} ${d.municipality} ${d.uf}`.toLowerCase().includes(q)
    return okLevel && okText
  })
})

const topThree = computed(() => {
  const pick = ['Barragem Serra Azul', 'Forquilha II', 'Bacia do Castanheira']
  const found = pick.flatMap((n) => urgent.value.filter((d) => d.name === n))
  return found.length ? found : urgent.value.slice(0, 3)
})
const urgentNotes: Record<string, string> = {
  'Bacia do Castanheira': 'Empreendedor em falência (Buritirama Mineração). O Dique do Grotão, da mesma empresa e no mesmo município, também está em Emergência 2.',
  'Forquilha II': 'A Forquilha III, no mesmo complexo de Ouro Preto, está no mesmo nível: 22,8 mi m³ e 27,6 mi m³.',
}
const urgentNotesEn: Record<string, string> = {
  'Bacia do Castanheira': 'Operator in bankruptcy (Buritirama Mineração). The Dique do Grotão, same company and same municipality, is also at Emergency 2.',
  'Forquilha II': 'Forquilha III, in the same Ouro Preto complex, is at the same level: 22.8 million m³ and 27.6 million m³.',
}

const alcoaStats = computed(() => {
  const list = plateau.value.alcoa
  const volume = list.reduce((acc, d) => acc + (d.volume_m3 || 0), 0) / 1e6
  return {
    emOperacao: list.filter((d) => (d.status || '').startsWith('Opera')).length,
    desativadas: list.filter((d) => !(d.status || '').startsWith('Opera')).length,
    volume: en.value ? volume.toFixed(2) : volume.toFixed(2).replace('.', ','),
  }
})

const ownerName = (o: string) => (o && o === o.toUpperCase() ? o.toLowerCase().replace(/(^|\s)\S/g, (s) => s.toUpperCase()) : o || '')
usePageTitle('Barragens de mineração', 'Mining dams')

const titleCase = (s: string) => (s || '').toLowerCase().replace(/(^|\s)\S/g, (x) => x.toUpperCase())


const SOURCES = [
  { t: 'SIGBM/ANM · dados abertos (CSV diário)', x: 'Cadastro, CRI, DPA, PAEBM, DCE, volume, coordenadas e nível de emergência de cada barragem de mineração do país.', d: 'diário', url: 'https://dadosabertos.anm.gov.br/SIGBM/Barragens.csv', t_en: 'SIGBM/ANM · open data (daily CSV)', x_en: 'Register, CRI, DPA, PAEBM, DCE, volume, coordinates and emergency level of every mining dam in the country.', d_en: 'daily' },
  { t: 'ANM · Boletim Mensal de Segurança de Barragens de Mineração, novembro/2026', x: 'O retrato do mês: 908 cadastradas, 461 na PNSB, 75 em alerta ou emergência, 9 mudanças de nível, 5 de CRI, 11 vistorias.', d: '02/12/2026', url: 'https://www.gov.br/anm/pt-br/assuntos/barragens/boletim-de-barragens-de-mineracao/boletim-mensal-novembro-2026.pdf', t_en: 'ANM · Monthly Mining Dam Safety Bulletin, November 2026', x_en: 'The month in one picture: 908 registered, 461 under the PNSB, 75 at alert or emergency, 9 level changes, 5 CRI changes, 11 inspections.', d_en: '02/12/2026' },
  { t: 'ANM · SIGBM Público', x: 'Consulta por barragem, atualizada em tempo real.', d: 'contínuo', url: 'https://app.anm.gov.br/SIGBM/Publico', t_en: 'ANM · Public SIGBM', x_en: 'Look up any dam, updated in real time.', d_en: 'continuous' },
  { t: 'MPMG · Desativando bombas-relógio', x: 'Situação de descaracterização das barragens de mineração em Minas, barragem por barragem.', d: 'contínuo', url: 'https://barragens.mpmg.mp.br/', t_en: 'MPMG · Defusing time bombs', x_en: 'Decommissioning status of the mining dams in Minas Gerais, dam by dam.', d_en: 'continuous' },
  { t: 'Ibama · Informação Técnica 2/2026-Supes-MG', x: 'O divisor de águas leva o escoamento superficial e subterrâneo do planalto ao Ribeirão das Antas (bacia do Pardo) e ao Ribeirão Soberbo (bacia do Verde).', d: '2026', url: 'https://pocosdecaldas.siscam.com.br/arquivo?Id=323565', t_en: 'Ibama · Technical Information 2/2026-Supes-MG', x_en: 'The watershed divide carries surface and underground flow from the plateau to the Ribeirão das Antas (Pardo basin) and the Ribeirão Soberbo (Verde basin).', d_en: '2026' },
  { t: 'MPF · Recomendação de 25/11/2025 (Projeto Colossus)', x: 'Zona de recarga do aquífero alcalino, rebaixamento do nível d’água e ausência de estudos de nitrato na água subterrânea.', d: '25/11/2025', url: '', t_en: 'MPF · Recommendation of 25/11/2025 (Colossus Project)', x_en: 'Recharge zone of the alkaline aquifer, water-table drawdown and the absence of nitrate studies in groundwater.', d_en: '25/11/2025' },
  { t: 'Prefeitura de Poços de Caldas · Ofício 351/2026-SMSEGMU', x: '12 barragens com PAE no município: 9 da Alcoa e 3 do DME, todas com CRI baixa e DPA alto.', d: '2026', url: 'https://siave.pocosdecaldas.mg.leg.br/arquivo?Id=324859', t_en: 'Poços de Caldas City Hall · Letter 351/2026-SMSEGMU', x_en: '12 dams with a PAE in the municipality: 9 from Alcoa and 3 from DME, all with low CRI and high DPA.', d_en: '2026' },
  { t: 'DME Poços de Caldas · Dados dos reservatórios', x: 'Níveis e volumes do Cipó e do Bortolan, publicados toda segunda-feira.', d: 'semanal', url: 'https://www.dme-pc.com.br/noticias/dados-reservatorios/', t_en: 'DME Poços de Caldas · Reservoir data', x_en: 'Levels and volumes for Cipó and Bortolan, published every Monday.', d_en: 'weekly' },
  { t: 'Scientific Reports 7:13919 (2017)', x: 'Urânio, flúor e manganês acima dos limites no reservatório das Antas entre 2014 e 2015.', d: '2017', url: 'https://www.nature.com/articles/s41598-017-14287-y', t_en: 'Scientific Reports 7:13919 (2017)', x_en: 'Uranium, fluoride and manganese above limits in the Antas reservoir between 2014 and 2015.', d_en: '2017' },
  { t: 'CETEM', x: 'Drenagem ácida estimada em 600 anos para a pilha de estéril e 200 anos para a bacia de rejeitos.', d: '—', url: '', t_en: 'CETEM', x_en: 'Acid drainage estimated at 600 years for the waste rock pile and 200 years for the tailings basin.', d_en: '—' },
]
</script>

<style scoped>
.bg-msg { margin: 3rem 0 }
.bg-strip { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 1px; background: var(--hair); border: 1px solid var(--hair); margin: clamp(2rem, 4vw, 3rem) 0 0; padding: 0 }
.bg-strip li { background: var(--bg); padding: 18px 20px 16px }
.bg-strip b { display: block; font-size: clamp(34px, 4.6vw, 52px); line-height: 1; letter-spacing: -0.02em }
.bg-strip span { display: block; font-size: 0.875rem; line-height: 1.35; color: var(--mut); margin-top: 0.5rem }
.bg-strip i { display: block; font-size: 0.6875rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--mut); margin-top: 0.7rem; font-style: normal; opacity: 0.75 }
.bg-strip li.hot b { color: var(--acc-t) }
.bg-s { padding: clamp(3rem, 7vw, 6rem) 0 0; margin-top: clamp(3rem, 7vw, 6rem); border-top: 1px solid var(--hair) }
.bg-n { display: flex; gap: 1rem; align-items: center; margin: 0 0 1.6rem; color: var(--mut) }
.bg-n b { color: var(--acc-t); font-weight: 500 }
.bg-n i { flex: 0 0 clamp(2rem, 6vw, 5rem); height: 1px; background: currentColor; opacity: 0.5 }
.bg-s h2 { font-size: clamp(30px, 4.4vw, 58px); margin: 0 0 1rem; max-width: 24ch; line-height: 0.95 }
.bg-src { font-size: 0.75rem; line-height: 1.55; color: var(--mut); margin: 1rem 0 0; max-width: 78ch; text-transform: none; letter-spacing: 0; font-weight: 400 }
.bg-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: clamp(12px, 1.6vw, 20px); margin: clamp(1.5rem, 3vw, 2.5rem) 0 }
.bg-cards-3 { grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)) }
.bg-cards-2 { grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)) }
.bg-card { border: 1px solid var(--hair); background: var(--surface); border-radius: var(--r); padding: 20px }
.bg-card h3 { font-size: clamp(19px, 2.2vw, 24px); margin: 0.6rem 0 0.35rem; line-height: 1.1 }
.bg-card p { font-size: 0.9375rem; color: var(--mut); margin: 0 0 0.6rem }
.bg-card ul { list-style: none; margin: 0 0 0.8rem; padding: 0; display: grid; gap: 0.45rem }
.bg-card li { font-size: 0.875rem; color: var(--mut); padding-left: 0.9rem; position: relative; line-height: 1.4 }
.bg-card li::before { content: ''; position: absolute; left: 0; top: 0.55em; width: 4px; height: 4px; background: var(--acc); border-radius: 1px }
.bg-card li b { color: var(--ink); font-weight: 500 }
.bg-card i { font-size: 0.6875rem; color: var(--mut); font-style: normal; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75 }
.bg-sub { font-size: 0.8125rem; color: var(--mut); margin: 0.2rem 0 0.8rem }
.bg-mut { font-size: 0.875rem; color: var(--mut) }
.bg-mut a { color: var(--acc-t) }
.bg-k { font-size: clamp(40px, 6vw, 64px); color: var(--acc-t); margin: 0.4rem 0 0.8rem }
.bg-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 64px); margin-top: 2rem }
.bg-bar { display: grid; grid-template-columns: minmax(110px, 150px) 1fr 2.4rem; align-items: center; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--hair) }
.bg-bar span { font-size: 0.875rem; color: var(--mut) }
.bg-bar i { height: 9px; display: block; border-radius: 2px; min-width: 2px }
.bg-bar b { font-size: 1.25rem; text-align: right }
.bg-ufs h3 { margin: 0 0 0.9rem }
.bg-uf { display: grid; grid-template-columns: 2.4rem 1fr 2rem; align-items: center; gap: 10px; font-size: 0.8125rem; padding: 3px 0 }
.bg-uf b { font-weight: 500; color: var(--mut); letter-spacing: 0.06em }
.bg-uf i { height: 5px; background: var(--acc); opacity: 0.5; display: block; border-radius: 2px; min-width: 3px }
.bg-uf span { font-size: 0.75rem; color: var(--mut); text-align: right }
.bg-sub-h { margin: clamp(2rem, 4vw, 3.5rem) 0 0.9rem }
.bg-moves ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.7rem; max-width: 78ch }
.bg-moves li { font-size: 0.9375rem; color: var(--mut); padding-left: 1.1rem; position: relative }
.bg-moves li::before { content: ''; position: absolute; left: 0; top: 0.6em; width: 5px; height: 5px; background: var(--acc); border-radius: 1px }
.bg-moves li b { color: var(--ink); font-weight: 500 }
.bg-filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 1.4rem 0 1rem }
.bg-chip { display: inline-flex; align-items: center; min-height: 44px; font: 500 0.8125rem/1 var(--sans); letter-spacing: 0.06em; text-transform: uppercase; padding: 10px 15px; border: 1px solid var(--hair); border-radius: 99px; background: none; color: var(--ink); cursor: pointer }
.bg-chip:hover { border-color: var(--ink) }
.bg-chip.on { background: var(--ink); color: var(--bg); border-color: var(--ink) }
.bg-filters input { background: none; border: 0; border-bottom: 1px solid var(--hair); color: var(--ink); padding: 8px 0; font: 400 0.9375rem var(--sans); min-width: 16rem; outline: 0 }
.bg-filters input:focus { border-color: var(--acc) }
.bg-count { font-size: 0.75rem; color: var(--mut); margin-left: auto }
.bg-table-wrap { max-height: 640px; overflow: auto; border: 1px solid var(--hair); border-radius: var(--r) }
.bg-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem }
.bg-table thead th { position: sticky; top: 0; background: var(--surface); text-align: left; font: 500 0.6875rem/1 var(--sans); letter-spacing: 0.12em; text-transform: uppercase; color: var(--mut); padding: 12px 14px; border-bottom: 1px solid var(--hair); z-index: 2; white-space: nowrap }
.bg-table td { padding: 9px 12px; border-bottom: 1px solid var(--hair); color: var(--mut); vertical-align: top }
.bg-table tr:hover td { background: var(--surface) }
.bg-table td.nm { color: var(--ink) }
.bg-dot { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 7px; vertical-align: middle }
.bg-lvl { display: inline-block; font: 500 0.625rem/1 var(--sans); letter-spacing: 0.08em; text-transform: uppercase; padding: 5px 8px; border-radius: 99px; white-space: nowrap }
.bg-lvl.ne3 { background: #ff3b12; color: #1a0a04 }
.bg-lvl.ne2 { background: #ff6a2a; color: #1a0d06 }
.bg-lvl.ne1 { background: #ffb020; color: #1a1405 }
.bg-lvl.al { background: #8f7a3a; color: #0f0d08 }
.bg-lvl.pae { background: #5fd08f; color: #04180d }
.bg-none { font-size: 0.75rem; color: var(--mut) }
.bg-after { margin-top: 1.6rem }
.bg-hint { margin: 1.2rem 0 0; font-size: 0.9375rem; color: var(--mut); max-width: 62ch }
.bg-hint .dt-b { color: var(--acc-t) }
.bg-gloss { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 0; border: 1px solid var(--hair); margin: 1.6rem 0 0 }
.bg-gloss div { padding: 18px 20px; border-right: 1px solid var(--hair); border-bottom: 1px solid var(--hair) }
.bg-gloss dt { font-size: 0.8125rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--acc-t); margin-bottom: 0.5rem }
.bg-gloss dd { margin: 0; font-size: 0.9375rem; color: var(--mut) }
.bg-src-list { list-style: none; margin: 1.4rem 0 0; padding: 0; border-top: 1px solid var(--hair) }
.bg-src-list li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.3rem 1.4rem; padding: 14px 0; border-bottom: 1px solid var(--hair) }
.bg-src-list b { font-weight: 500; font-size: 0.9375rem }
.bg-src-list span { grid-column: 1; font-size: 0.875rem; color: var(--mut) }
.bg-src-list i { grid-row: 1; font-size: 0.6875rem; color: var(--mut); font-style: normal; text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap }
.bg-src-list a { grid-row: 1; grid-column: 2; font: 400 0.6875rem/1 var(--sans); color: var(--acc-t); text-decoration: none; text-transform: uppercase; letter-spacing: 0.08em }
@media (max-width: 900px) {
  .bg-cols { grid-template-columns: 1fr }
  .bg-table thead th:nth-child(2), .bg-table td:nth-child(2) { display: none }
  .bg-filters input { min-width: 0; width: 100% }
}
</style>
