-- 036: (1) foto/descricao de agentes culturais da regiao a partir das fontes publicas
-- (Mapa Cultura BR / Rede Floresta Ativista - perfis publicos, url ja registrada em sources).
-- Pedido do editor 07/12/2026 01:31. So preenche campos vazios (cover/description null ou '').
-- Avatares: 6 perfis sem cover nao tem arquivo publico utilizavel na fonte (url vazia/403/404);
-- 1 novo avatar baixado. (2) featured_rank 5-14 para os membros aprovados da comitiva
-- Climax MG / Casa Ninja Pocos de Caldas (pedido do editor 01:31; Guardioes ficam 0-4).

-- Foto: Lucas Barboza Vicente (fonte: perfil publico Mapa Cultura BR)
update public.vulcan_places set cover = '/media/perfis/mapa_cultura-289666.jpg', cover_credit = E'Mapa Cultura BR (perfil público)\nhttps://mapa.cultura.gov.br/agente/289666/', updated_at = now()
where id = '6aef520e-e086-4d87-9e0b-8d1cab3cf0b9' and (cover is null or cover = '');

-- Bios (shortDescription do perfil publico; so onde description esta vazia):
update public.vulcan_places set description = 'Toco na noite desde 1994 a banda estamos juntos desde de 2000 fazemos música autoral e tributo a Raul Seixas e tocamos nossas músicas no meio as mais pedidas são as São Tomé das Letras Minha viagem e por isso eu vou pra STL', updated_at = now()
where id = '7d7e443a-0c26-44eb-bcad-f1cbbf9c0c78' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Rapper Lex (Alex Sander), nascido em 1996 em Poços de Caldas (MG), vive a cultura hip-hop desde 2009. Já se apresentou em diversos palcos do Brasil e dividiu cena com nomes como Ao Cubo, Realidade Cruel, Dexter e Racionais. Com mais de 10 clipes lançados, 2 álbuns e projetos sociais voltados para jovens, também é fundador de uma produtora de audiovisual em sua cidade, fortalecendo a cena independente e levando o rap como voz de resistência e transformação.', updated_at = now()
where id = '90758fd7-e3aa-4d47-8bf4-83517b0eadd6' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Mãe Ana de Iansã no Terreiro de Umbanda Caboclo Pedra Branca, é mulher negra, mãe, avó e ativista em favor das populações negras do sul de Minas Gerais e pelas culturas de matrizes africanas e indígenas locais. É representante da Câmara Setorial de Culturas Tradicionais no Conselho Municipal de Cultura de Poços de Caldas, fundadora e presidente da Associação Afro Ancestral de Poços de Caldas (MG).', updated_at = now()
where id = '934cadc7-90c6-42fc-9057-02968e75bbad' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Diretor de patrimônio e curador de exposições do Museu de Arte Sacra da Diocese de São João da Boa Vista-SP', updated_at = now()
where id = 'b17e99ff-d71a-439e-b0d7-254d8eb6ee90' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Sócio-Proprietário da produtora audiovisual Aldeia Criativa', updated_at = now()
where id = '16c3fc30-ff1d-4301-8122-87bb96de51c9' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Mununu é o nome artístico de Antônio Rafael Andrade, cantor, compositor e violonista brasileiro que transita pela MPB, com forte influência da música mineira e das tradições culturais negras do Brasil. Sua sonoridade dialoga com o legado do Clube da Esquina, evocando referências como Milton Nascimento, ao mesmo tempo em que incorpora ritmos afro-brasileiros vindos da Bahia e de Minas Gerais. O re', updated_at = now()
where id = '5dba4b92-9789-4377-b781-70d8bc756546' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'O projeto Árvores que Flutuam nasce entre as montanhas sul mineiras. Em Poços de Caldas surgem os primeiros versos e acordes do trabalho intitulado “Almanaque de Floresta Sideral”, álbum de estréia que chega com uma fusão de rock psicodélico, melodias singulares e letras que passeiam entre a natureza e o cosmos.', updated_at = now()
where id = '0a73bf30-dfa9-46b7-9da0-db8505b543a2' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'A Associação Sul Mineira de Cinema engloba todos os entusiastas e cinéfilos a trabalharem juntos formando um time para novas produções cinematográficas.', updated_at = now()
where id = 'cd853ca7-49e7-48d3-8a25-220b7c57b72a' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Banda de Música fundada em 03/10/1991 permaneceu em atividade até dezembro de 2015 , voltou suas atividades em 30/07/2024 está em implementação uma Escola Livre de Música.', updated_at = now()
where id = '860a7d6d-5de6-434f-a1f5-62254ca0ec78' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'O Barracão da Tomiko - artes e criatividade é um espaço aberto a comunidade que desde 2015 acolhe projetos culturais, sociais e educacionais estimulando saberes e vivências e o convívio de diferentes públicos...', updated_at = now()
where id = '6cae12d9-19f6-4760-98a5-dddf4ef975af' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Projeto ler o mundo - Contação de história Oficinas e apresentação de Hip hop Oficinas e palestras de interesse da comunidade: dobradura, sabão ecológico, caixinhas de papel, etc. Palestras Sexo na adolescência, saúde da mulher, DST, Alcolismo, etc Roda de leitura Saraus literários temáticos ou livres Sessão de filmes - Férias dentre outros', updated_at = now()
where id = 'd5a75961-28c6-4f43-8b31-2ddf4ce39cc7' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'O Instituto Cultural Sul Mineiro – Casa da Cultura de Caldas é uma organização não governamental voltada para o fomento à arte e à cultura. Sua atuação se dá por meio da criação artística, da arte-educação e da promoção de eventos culturais, como exposições, cursos e saraus. Atualmente, a Casa oferece oficinas de Artes Plásticas, Leitura, Coral Canto da Terra e Orquestra Jovem.', updated_at = now()
where id = '587ea6d1-f3ee-4ff5-b496-ee58263e1109' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Empresa no ramo de produção cultural, criada em 2020 na cidade de São João da Boa Vista / SP', updated_at = now()
where id = '6f8429ae-1e70-416b-b5c7-e8af2169ebd4' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'China Trindad | Alt Rock / Rap Fusion', updated_at = now()
where id = 'fc30c587-976e-4f68-85ed-311fc78b4570' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'A Cia Circônicos, fundada em 2017 por Ibrian Azzi e Daiana Aranda, é uma companhia de artes circenses dedicada à criação de espetáculos e projetos de circo social. Combinando técnica, criatividade e compromisso social, a Cia. Circônicos transforma o circo em uma ferramenta de aprendizado e transformação cultural, deixando um impacto duradouro em cada projeto que realiza.', updated_at = now()
where id = 'e5323e15-c8f3-40e8-95ca-4dc1a56ef8f4' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Clisthenis Betti: 35 anos de Carreira Escritor, ator, dramaturgo e arte-educador. Fundador da Companhia de Teatro Monteiros e Lobatos; autor de peças como "A Fantástica Máquina de Reciclagem" e "O Casamento do Sapo Inácio". Graduação em História pela UNIFEOB. Autor do livro "O Rei Sapo". Promove oficinas de contação de histórias há mais de 15 anos', updated_at = now()
where id = 'e1986e5c-7165-4a6f-ac9c-3d935a554a1a' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Escritório de Apoio a Projetos: Articulações Institucionais Captação de Recursos Gestão de Projetos', updated_at = now()
where id = 'ff57dc1a-11bb-4ef4-923c-ba7e671d516f' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Trabalho com música, capoeira Angola e audiovisual. Libertário, artivista, morados de Poços de Caldas.', updated_at = now()
where id = '2ccaaab7-9b3d-4e82-81aa-e0a70bca7a20' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Tenho experiência em gestão e produção de projetos, liderando e coordenando iniciativas com foco em planejamento, organização e execução. Sou co-criadora do Projeto Curas, uma pesquisa audiovisual que documenta percursos espirituais e relações de afeto no Sul de Minas Gerais.', updated_at = now()
where id = '0a247e62-f553-4f9d-8db9-e43728d9d364' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Dough é Mc de Rap, produtor musical e DJ de Poços de Caldas, MG. Com 16 anos dedicados a cultura Hip-Hop e shows no Brasil e Europa, premiado pela Funarte com as obras musicais “Aláfia” e “Cabeça de Máquina” através do prêmio Funarte RespirArte e trabalhos realizados na área de arte-educação com projetos socioculturais ligados a jovens em escolas.', updated_at = now()
where id = '7b4ed15c-0beb-497f-afdb-d5de81e2594c' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Sou uma mulher cis gorda maior, Educadora Popular Sócio Ambiental, feminista, antifascista,antifascista, socialista, militante dos Direitos Humanos, da Marcha Mundial das Mulheres. Estou na Coordenação da Economia Solidária e na Diretoria Executiva da ONG Planeta Solidario como ambientalista. Fundadora do primeiro coletivo feminista de Poços de Caldas-MG', updated_at = now()
where id = '593c12b4-f42f-4956-ae35-3e7aa12f7f44' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Cantora e Compositora, Fernanda apresenta o tributo a Rita Lee desde 2019 e o Rock das Kids . Solo,em trio ou banda com repertório de clássicas da mpb, samba , rock nacional,reggae e rap desde 2005.As composições estão em todas plataformas digitais: Fernanda Rossi. Vídeos no canal Poços curte em casa no YouTube: Fernanda Rossi e acustica mineira e " Fino da bossa " .', updated_at = now()
where id = '7345b44b-953e-43bf-b20c-6205fbe28ea3' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Bacharel em Comunicação Social / Rádio e TV (2007), com mestrado em Antropologia (2015), ambos pela UFPB. Com atenção voltada ao cinema documentário, já dirigiu alguns curtas-metragens e tem trabalhado como atualmente como montador/editor, sendo associado ao Edt - Assoc. de Profissionais de Edição Audiovisual. É conselheiro titular no Conselho Municipal de Política Cultural de Poços de Caldas.', updated_at = now()
where id = '585ba3ba-ff1e-49b3-a55e-4e8636c44ac6' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Professora, pesquisadora e produtora cultural. Doutoranda em Antropologia Social, com graduação e mestrado em Ciências Sociais. Atuo no Instituto Imuê - Mulheres e Economia (https://institutoimue.org/) e sou cocriadora e agente cultural no Projeto Curas (www.projetocuras.com.br), iniciativa premiada pelo IPHAN em 2023 com o Selo Rodrigo Melo Franco de Andrade. Trabalho no sul de Minas Gerais.', updated_at = now()
where id = '56765b4f-82ca-4d4c-8554-ce41b62d05d7' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Gabriela, formada em Arquitetura e Urbanismo, busca inovação e experimentação em projetos internacionais. Especializada em diversas áreas como Design de Interiores, Fotografia, Cinema, Patrimônio Cultural, e Paisagismo. Participa de workshops de Imagem, Fotografia, Cinema e festivais de dança contemporânea, focando em produção 3D, arquitetura e marcas para experiências únicas.', updated_at = now()
where id = '0821b7a7-8eb3-4eb8-b838-562768c58b67' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Produtor musical e de vídeo com experiência em edição e gravação, com diversos trabalhos finalizados e com alcance internacional, criação de campanha publicitária para combate da violência contra a mulher, participação em dezenas de projetos públicos municipais e também premiado junto a outro artista na Funarte com obra autoral de teatro no modelo audiovisual.', updated_at = now()
where id = 'e28bf3cb-090d-47e4-a507-baa69d9f9f37' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Ator, diretor e dramaturgo além de ser roteirista e produtor de conteúdos audiovisuais dedicada a produção infantil de Live action e animação.', updated_at = now()
where id = '3ef011f7-386b-4a42-8f2c-0e15162212ac' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Empresária e Curadora do Festival Literário Internacional de Poços de Caldas.', updated_at = now()
where id = '45e0c14f-9454-49fc-a9ec-d2abb5d683e4' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Goja é uma produtora de conteúdos voltada para o publico infantil e infanto-juvenil em diversas linguagens', updated_at = now()
where id = 'cfb78af5-c8a1-43d2-8f88-6d50fdd936d9' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Produtor cultural a 14 anos. Idealizador do projeto social, Ressignificando a vida pela arte e movimento a 11 anos consecutivos entre outros projetos.', updated_at = now()
where id = '16d3ca7a-2058-432c-ac74-5b2c6f4e4b77' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Artista profissional de artes integradas como música, dança, circo e teatro desde 2012, produtor cultutal formado desde 2020!', updated_at = now()
where id = 'c017d8a1-b576-4230-80b5-acdb31319159' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Criado em 2004 o Instituto Lambari, Arte Cultura e Educação têm por missão: Apoiar, incentivar, desenvolver e promover cultura, educação, cidadania, preservação e conservação do meio ambiente e o desenvolvimento sustentável. O Centro Educacional e Cultural Kaffehuset Friele, espaço no qual se desenvolve o projeto, tem por missão promover e divulgar a cultura regional, brasileira e universal em Poços de Caldas. Através da valorização da diversidade de experiências culturais de uma sociedade tão complexa e heterogênea como a brasileira, apoia as manifestações culturais que contribuem para a expa', updated_at = now()
where id = '77bed6f5-d661-49a9-b0a6-65470627156f' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Sou estudante de engenharia da computação e participo de um projeto de extensão chamado laboratório VOA no qual há diversos projetos culturais e artísticos', updated_at = now()
where id = 'cc9046de-8cd3-4fdf-b5ba-3d9212870186' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Estudante de Comunicação Social Publicidade e Propaganda na PUC Minas e bailarina', updated_at = now()
where id = '1a9ac78a-8b74-4f43-a0c5-385004b91c85' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Juliana de Almeida - 48 anos - atriz diretora escritora- professora de teatro e filosofia', updated_at = now()
where id = 'f4c8b67c-3645-4a14-885d-37b6204d0aa3' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Dançarina, professora, coreógrafa, modelo, ativista cultural, administradora. Buscando unir todos esses saberes para fazer arte. Uma artista em movimento.', updated_at = now()
where id = 'f723d137-f85e-4091-a3d1-9b05e1e87b78' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Graduanda no sétimo período em Relações Internacionais. Com experiência em escrita por meio de participação do projeto MiniONU e Conjuntura Internacional, na qual eu era responsável por escrever artigos para blogs dos sites. Além disso, tenho experiência na formatação de escrita, visto que atuei como Estagiária nas revistas Fronteira, Conjuntura Internacional e Estudos Internacionais. Atualmente, sou Estagiária do setor financeiro, trabalho com área de financiamento do banco com times de futebol brasileiros.', updated_at = now()
where id = 'acb95dd8-f152-429e-8c57-061c4c10cc29' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Como você querer contar a sua história? Ensaios • Retratos • Momentos reais 📍 Poços de Caldas - MG', updated_at = now()
where id = '4363d2bd-970c-468e-ac04-645dbf2aff9f' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Gestora Cultural desde 2007 na Instituição Casa da Árvore', updated_at = now()
where id = '0a65ddf5-11c6-44b0-bc08-d258bd1ad081' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Poeta, Educadora social e produtora cultural', updated_at = now()
where id = '6c18d227-2915-4f75-adce-bb34a65ae977' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Eu sou o Lucas! Nasci em 2005 em Andradas-MG e atuo como videomaker, fotógrafo, designer, editor de vídeo e produtor cultural freelancer. Sou apaixonado por cinema, audiovisual no geral e tudo que me faz pensar e sentir diferente.', updated_at = now()
where id = '6aef520e-e086-4d87-9e0b-8d1cab3cf0b9' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Artista plástico e musicista Poços Caldense desde 1999', updated_at = now()
where id = '352e002f-cf39-4f59-97e3-302f529b7ec7' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Sou servidor público da Prefeitura de Poços de Caldas, em Minas Gerais, na Secretaria de Cultura. Tenho mais de 20 anos de atuação na gestão pública na área da Cultura, com participação na Rede Mineira de Gestores Municipais de Cultura e Turismo e na Rede Nacional de Gestores Municipais de Cultura.', updated_at = now()
where id = '036b53d6-2580-4a6f-8aaf-63ae6d34b42a' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'WOLF BORGES, é Produtor Cultural com 40 anos de atuação. Músico, compositor, letrista, poeta, roteirista que também faz suas primeiras incursões pelo cinema.', updated_at = now()
where id = '986186cc-ca9a-4dc7-b7b9-9c64a0e5ac49' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Graduada em Comunicação Social – Jornalismo pela PUC-Campinas - SP - DRT 47.998/2002 Atriz – Atestado de Capacitação Profissional – SATED – nº 10.934 Socia proprietária da agência e produtora Lavanda Cultural - https://www.instagram.com/lavandacultural/', updated_at = now()
where id = '16802792-c8f6-43c0-858e-345976758cc7' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Pastor presbiteriano, Co-fundador do Cineclube Andradas, Poeta e Conselheiro Municipal de Cultura.', updated_at = now()
where id = 'b72fba7b-e301-447f-b188-5384630f7e96' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Formado em Licenciatura e Bacharelado em Artes Visuais e cursando Mestrado pela UNICAMP tem experiência em ensino e gestão de projetos artísticos. Atuou como Educador em projetos sociais e escolas de Campinas SP , assim como atua há uma década no Projeto Janela Mágica como Ilustrador e Oficineiro. Participou de diversas exposições com obras em Pintura, Escultura, Fotografia e Instalações.', updated_at = now()
where id = 'aecbfba9-bef2-4cfb-b333-e54789e1d43b' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'toco, crio, canto, ensino, atuo, produzo. MG', updated_at = now()
where id = 'bfddd9db-6dfc-483a-b559-bd84360516e2' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Ator, comediante, produtor cultural.', updated_at = now()
where id = 'eec92046-fd68-4dcc-9331-9e748b89deb9' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Músico, compositor e produtor cultural', updated_at = now()
where id = '55d0b188-c2f9-419f-a52c-fad4f1f2d021' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Ponto de Cultura, certificação direta via edital', updated_at = now()
where id = '8d8f1c98-9427-4f3f-b0c3-cfeefd9dedab' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Jornalista, responsável pela pesquisa e produção de conteúdos informativos e audiovisuais da Casa da Cultura de Caldas; participa de grupos de pesquisa da memória histórica e cultural de Caldas e região.', updated_at = now()
where id = 'ef2052f4-db01-4f32-af76-41bd3ffd36b6' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'O grupo iúna foi formado em Poços de Caldas, sul de Minas Gerais pelos integrantes Renato Albino na voz, Pedro Cezar na guitarra e Dough nas batidas digitais e samples, levando como prioridade a música autoral, uma mescla da cultura popular mineira, campesina e afro-brasileira como a capoeira, o maracatu, a congada, o caiapó, moda de viola, a folia de reis com elementos da música contemporânea, como o rap, reggae, sound system e a nova mpb. O nome “iúna” deriva de anhuma, “Ave Preta” em tupi, umas das línguas dos povos indígenas do Brasil, o canto de iúna significa um alerta, um presságio, sug', updated_at = now()
where id = '1b23b30d-2c09-42fb-a152-3c1e8b09941c' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'MB2, nome artístico de Bebeto Moraes, é rapper de Poços de Caldas (MG) com trajetória no Hip-Hop desde os anos 2000. Ganhou destaque nacional com o grupo Uclanos, finalista do Astros (SBT), e já se apresentou no Prêmio Hutuz, Circo Voador (RJ), HackTown, Festival de Inverno de Poços de Caldas, IMS e Sesc. Em 2025 recebeu o Prêmio Raízes de Minas na categoria Hip Hop.', updated_at = now()
where id = '6a53fcca-3f5c-4586-87df-87a4da9bfbe5' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Semeador, referência do Hip Hop no sul de Minas, soma mais de 25 anos de carreira. Iniciou em 1996, com Real Face do Gueto e seguiu solo em 2007. Lançou 9 álbuns, com participações de grandes nome do rap nacional, Criou o projeto Hip Hop VS Drogas esta com novo disco pronto pra agosto o 10° da carreira, um documentário e o 2º livro a caminho, acabou de bater 1 milhão de views como a nova música.', updated_at = now()
where id = 'e2559364-3603-44fc-8ae9-b8890e093383' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Artista visual, animadora e produtora cultural, atua desde os anos 2000 em projetos que integram artes visuais, educação e audiovisual. Graduanda em Artes Visuais (2025), tem formação complementar em aquarela, colagem, cinema e animação. Atua no Oficina da Terra com destaque na produção executiva e criação artística de projetos, com ampla experiência em oficinas, festivais e ações formativas.', updated_at = now()
where id = '0e087506-7af0-49c1-ae9b-4877f177573f' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Grupo inclusivo de teatro, iniciado em 2019 e sediado em São João da Boa Vista', updated_at = now()
where id = '8f117ddf-aefa-4578-9ddf-62e3ae12e93c' and (description is null or btrim(description) = '');
update public.vulcan_places set description = 'Há uma crise climática: uni-vos, jovens! Para as crianças, com música, até o infinito. Tupã Levi é ativista, poeta, artista audiovisual e ator. Desde 2012, desenvolve projetos socioambientais e artísticos na comunidade local e internacional. Atualmente, com 19 anos, ocupa o cargo de Regional Director of South America na ONG Earth Guardians. Cofundador do projeto banda Impermanente. Viajante art.', updated_at = now()
where id = '8253db42-4e79-42ee-aa14-4200e9bebe43' and (description is null or btrim(description) = '');

-- Destaque da comitiva Climax MG (Pocos de Caldas) nas categorias do diretorio:
update public.vulcan_people set featured_rank = 5, updated_at = now() where slug = 'carol-gatti' and featured_rank is null;
update public.vulcan_people set featured_rank = 6, updated_at = now() where slug = 'eloa-souza' and featured_rank is null;
update public.vulcan_people set featured_rank = 7, updated_at = now() where slug = 'evila-dos-anjos' and featured_rank is null;
update public.vulcan_people set featured_rank = 8, updated_at = now() where slug = 'fernanda-caravana' and featured_rank is null;
update public.vulcan_people set featured_rank = 9, updated_at = now() where slug = 'gilbao-leeu' and featured_rank is null;
update public.vulcan_people set featured_rank = 10, updated_at = now() where slug = 'giulianne-caravana' and featured_rank is null;
update public.vulcan_people set featured_rank = 11, updated_at = now() where slug = 'padu-caravana' and featured_rank is null;
update public.vulcan_people set featured_rank = 12, updated_at = now() where slug = 'pamela-nogueira' and featured_rank is null;
update public.vulcan_people set featured_rank = 13, updated_at = now() where slug = 'rose-caravana' and featured_rank is null;
update public.vulcan_people set featured_rank = 14, updated_at = now() where slug = 'tassio-lopes' and featured_rank is null;
