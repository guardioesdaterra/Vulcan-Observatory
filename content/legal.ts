export type LegalSec = { h: string; p: string[] }
export type LegalDoc = { title: string; kicker: string; lede: string; updated: string; secs: LegalSec[] }
export type LegalSet = { pt: LegalDoc; en: LegalDoc }

export const PRIVACY: LegalSet = {
  pt: {
    kicker: 'Aplicativo Vulcan Observatory',
    title: 'Política de privacidade',
    lede: 'O Vulcan Observatory reúne dados públicos sobre o planalto vulcânico de Poços de Caldas, com fonte e data. Esta página explica quais dados pessoais o site usa, para quê e como pedir correção ou remoção.',
    updated: 'Atualizada em 7 de dezembro de 2026.',
    secs: [
      { h: 'Quem é o responsável', p: ['O Vulcan Observatory é um projeto comunitário do Earth Guardians (Guardiões da Terra), no Brasil. Este site não pertence a uma empresa e não vende produtos nem serviços.', 'Para qualquer pedido sobre dados, use o botão “Sugerir correção”, que fica no rodapé de todas as páginas.'] },
      { h: 'Quais dados usamos', p: ['Dados públicos: informações publicadas por fontes públicas e permitidas (órgãos, publicações, bases abertas). Cada item mostra a fonte, a licença quando existe e a data da coleta. Não coletamos Facebook, Instagram nem Google Maps. Não publicamos contatos pessoais, como telefone.', 'Login com Google: serve só para identificar administradores e donos de perfil. Recebemos do Google o nome e o e-mail da conta, e nada além disso. Não acessamos contatos, agenda, arquivos, e-mails nem outros dados da sua conta Google.', 'Contribuições: o que você escolhe enviar pelos formulários (por exemplo, dados de um perfil, um link, uma correção ou um pedido de vínculo com um perfil ou espaço), junto com o nome e o e-mail da sua conta.', 'Dados técnicos: o navegador guarda localmente suas preferências, como idioma, tema e tamanho do texto, e uma sessão de login. O site não usa cookies de publicidade nem ferramentas de rastreamento de terceiros.'] },
      { h: 'Para que usamos', p: ['Para entrar na conta, permitir que cada pessoa cuide do próprio perfil e que um administrador revise o que é enviado antes de publicar.', 'Para analisar pedidos de correção, de remoção e de vínculo com perfis ou espaços.', 'Não usamos seus dados para publicidade, perfilamento nem decisões automatizadas.'] },
      { h: 'Com quem compartilhamos', p: ['Não vendemos nem compartilhamos o seu nome ou o seu e-mail com terceiros. O e-mail não aparece em nenhuma página pública.', 'O site é hospedado e armazenado em serviços de infraestrutura, que processam os dados apenas para manter o site no ar. O login é feito pelo Google. O que você escolhe publicar em um perfil, como nome e texto, fica visível ao público.', 'Podemos divulgar dados se uma lei ou ordem judicial exigir.'] },
      { h: 'Por quanto tempo guardamos', p: ['Guardamos os dados da conta e das contribuições enquanto o perfil existir ou o projeto precisar deles para revisar e registrar o que foi publicado. Ao receber um pedido de remoção, apagamos ou anonimizamos o dado, salvo se a lei exigir guardá-lo.'] },
      { h: 'Seus direitos', p: ['Conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir confirmação de que tratamos seus dados, acesso, correção, anonimização, eliminação e informação sobre o compartilhamento, e pode retirar o consentimento.', 'Como pedir: use o botão “Sugerir correção” no rodapé e diga qual perfil ou dado é o caso. Se o dado é sobre você e foi publicado por fonte pública, também tratamos o pedido de remoção.', 'Você também pode revogar o acesso do Vulcan Observatory à sua conta nas configurações de segurança da sua conta Google.'] },
      { h: 'Segurança', p: ['O acesso a funções de edição exige login e, para administração, permissão específica. Revisamos as contribuições antes de publicar. Nenhum sistema é totalmente seguro, e procuramos limitar os dados coletados ao mínimo.'] },
      { h: 'Crianças', p: ['O site não é dirigido a crianças e não pede dados de menores de 13 anos para contas.'] },
      { h: 'Mudanças nesta política', p: ['Quando mudarmos esta política, a data de atualização acima será alterada. A versão em vigor é a publicada nesta página.'] },
    ],
  },
  en: {
    kicker: 'Vulcan Observatory application',
    title: 'Privacy policy',
    lede: 'Vulcan Observatory gathers public data about the Poços de Caldas volcanic plateau, with source and date. This page explains which personal data the site uses, what for, and how to ask for correction or removal.',
    updated: 'Updated on December 7, 2026.',
    secs: [
      { h: 'Who is responsible', p: ['Vulcan Observatory is a community project of Earth Guardians (Guardiões da Terra), in Brazil. The site does not belong to a company and does not sell products or services.', 'For any request about data, use the “Suggest a correction” button in the footer of every page.'] },
      { h: 'Which data we use', p: ['Public data: information published by public and permitted sources (agencies, publications, open datasets). Each item shows its source, the licence when there is one, and the collection date. We do not collect from Facebook, Instagram or Google Maps. We do not publish personal contacts such as phone numbers.', 'Google sign-in: used only to identify administrators and profile owners. We receive the account name and email from Google, and nothing else. We do not access your contacts, calendar, files, emails or other Google account data.', 'Contributions: what you choose to submit through the forms (for example profile details, a link, a correction or a request to be linked to a profile or place), together with the name and email of your account.', 'Technical data: your browser stores your preferences locally, such as language, theme and text size, and a login session. The site uses no advertising cookies and no third-party tracking tools.'] },
      { h: 'What we use it for', p: ['To sign you in, let each person manage their own profile, and let an administrator review what is submitted before it is published.', 'To review correction, removal and profile or place link requests.', 'We do not use your data for advertising, profiling or automated decisions.'] },
      { h: 'Who we share it with', p: ['We do not sell or share your name or email with third parties. Your email does not appear on any public page.', 'The site is hosted and stored on infrastructure services, which process data only to keep the site running. Sign-in is done through Google. What you choose to publish on a profile, such as a name and text, is visible to the public.', 'We may disclose data if a law or court order requires it.'] },
      { h: 'How long we keep it', p: ['We keep account and contribution data while the profile exists or while the project needs it to review and record what was published. When we receive a removal request, we delete or anonymise the data, unless the law requires us to keep it.'] },
      { h: 'Your rights', p: ['Under the Brazilian General Data Protection Law (Law 13,709/2018), you can ask to confirm that we process your data, to access, correct, anonymise or delete it, and for information about sharing, and you can withdraw consent.', 'How to ask: use the “Suggest a correction” button in the footer and say which profile or data it concerns. If the data is about you and was published from a public source, we also handle the removal request.', 'You can also revoke Vulcan Observatory access to your account in your Google account security settings.'] },
      { h: 'Security', p: ['Editing features require sign-in and, for administration, a specific permission. We review contributions before publishing. No system is fully secure, and we aim to keep the data collected to a minimum.'] },
      { h: 'Children', p: ['The site is not aimed at children and does not ask for account data from anyone under 13.'] },
      { h: 'Changes to this policy', p: ['When we change this policy, the update date above will change. The version in force is the one published on this page.'] },
    ],
  },
}

export const TERMS: LegalSet = {
  pt: {
    kicker: 'Aplicativo Vulcan Observatory',
    title: 'Termos de serviço',
    lede: 'Ao usar o Vulcan Observatory, você concorda com estes termos. Eles são curtos de propósito: o site existe para tornar público, com fonte, o que já é público sobre o planalto vulcânico.',
    updated: 'Atualizados em 7 de dezembro de 2026.',
    secs: [
      { h: 'O que é o serviço', p: ['O Vulcan Observatory é um site comunitário e gratuito com mapa, diretório e perfis de pessoas, projetos e lugares do planalto de Poços de Caldas, a partir de fontes públicas. É mantido pelo Earth Guardians (Guardiões da Terra), no Brasil.'] },
      { h: 'Conta e login', p: ['Ler o site não exige conta. Para editar um perfil ou pedir vínculo com um espaço, você entra com sua conta Google. Usamos apenas o nome e o e-mail, como descrito na política de privacidade.', 'Você é responsável pelo que é feito na sua conta. Administradores têm permissões extras e as usam só para revisar e publicar conteúdo.'] },
      { h: 'Regras para contribuições', p: ['Envie apenas conteúdo que seja seu ou que você tenha o direito de compartilhar, e de preferência com a fonte ou um link.', 'Não envie dados pessoais de terceiros sem fonte pública, contatos pessoais como telefone, conteúdo ofensivo, discriminatório, falso ou enganoso, nem material que viole direitos autorais.', 'Perfis e informações sobre pessoas só aparecem com fonte pública ou aprovação do editor responsável. Ao enviar um conteúdo, você autoriza o projeto a exibi-lo no site e no mapa. Você continua dono dele e pode pedir a remoção.', 'Um administrador revisa as contribuições antes de publicar e pode recusar, editar ou remover o que não cumprir estas regras.'] },
      { h: 'Vínculo com perfis e espaços', p: ['Quem cuida de um espaço, coletivo ou ponto de cultura pode pedir o vínculo. Um administrador confirma manualmente. Dar informações falsas para obter um vínculo é motivo para recusar ou desfazer o pedido.'] },
      { h: 'Uso aceitável', p: ['Não tente acessar áreas restritas sem permissão, sobrecarregar o site, copiar dados de forma automática em volume que prejudique o serviço, nem usar o site para assediar ou expor pessoas.'] },
      { h: 'Dados e fontes', p: ['Os dados vêm de fontes públicas indicadas em cada item, com a data da coleta. O que ainda não foi checado pela equipe aparece marcado como tal. Os dados podem ter atrasos, erros ou mudar na origem.', 'Viu um erro ou tem uma fonte melhor? Use o botão “Sugerir correção” no rodapé de todas as páginas. O mesmo botão serve para pedir a remoção de um dado sobre você.'] },
      { h: 'Sem garantia', p: ['O site é oferecido “como está”. Não garantimos que os dados sejam exatos, completos ou atuais, nem que o site funcione sem interrupções. O conteúdo é informativo e não substitui consulta oficial, parecer técnico ou aconselhamento jurídico.'] },
      { h: 'Limite de responsabilidade', p: ['Na medida permitida pela lei, o projeto e seus voluntários não respondem por danos indiretos ou decisões tomadas com base no conteúdo do site. Nada nestes termos exclui direitos que a lei brasileira não permite excluir, como os do consumidor, quando aplicáveis.'] },
      { h: 'Propriedade e licenças', p: ['O código do site é aberto, no repositório do projeto no GitHub. Cada dado, imagem ou texto de terceiros segue a licença e os direitos de sua fonte, indicados no item. Marcas e nomes citados pertencem aos seus donos.'] },
      { h: 'Encerramento', p: ['Você pode parar de usar o site e pedir a remoção dos seus dados a qualquer momento. Podemos suspender uma conta que viole estes termos.'] },
      { h: 'Mudanças e lei aplicável', p: ['Podemos atualizar estes termos, com nova data nesta página. Estes termos seguem a lei brasileira. Fica eleito o foro do domicílio do usuário, quando ele for consumidor, ou o foro da comarca de Poços de Caldas, Minas Gerais, nos demais casos.'] },
    ],
  },
  en: {
    kicker: 'Vulcan Observatory application',
    title: 'Terms of service',
    lede: 'By using Vulcan Observatory, you agree to these terms. They are short on purpose: the site exists to make public, with sources, what is already public about the volcanic plateau.',
    updated: 'Updated on December 7, 2026.',
    secs: [
      { h: 'What the service is', p: ['Vulcan Observatory is a free community site with a map, a directory and profiles of people, projects and places on the Poços de Caldas plateau, built from public sources. It is maintained by Earth Guardians (Guardiões da Terra), in Brazil.'] },
      { h: 'Account and sign-in', p: ['Reading the site needs no account. To edit a profile or ask to be linked to a place, you sign in with your Google account. We use only the name and email, as described in the privacy policy.', 'You are responsible for what is done with your account. Administrators have extra permissions and use them only to review and publish content.'] },
      { h: 'Rules for contributions', p: ['Submit only content that is yours or that you have the right to share, preferably with a source or a link.', 'Do not submit personal data about others without a public source, personal contacts such as phone numbers, offensive, discriminatory, false or misleading content, or material that infringes copyright.', 'Profiles and information about people appear only with a public source or the approval of the responsible editor. By submitting content, you allow the project to display it on the site and the map. You remain its owner and can ask for its removal.', 'An administrator reviews contributions before publishing and may refuse, edit or remove what does not follow these rules.'] },
      { h: 'Links to profiles and places', p: ['Whoever looks after a place, collective or culture point can ask to be linked to it. An administrator confirms manually. Giving false information to obtain a link is a reason to refuse or undo the request.'] },
      { h: 'Acceptable use', p: ['Do not try to access restricted areas without permission, overload the site, copy data automatically in volumes that harm the service, or use the site to harass or expose people.'] },
      { h: 'Data and sources', p: ['Data comes from the public sources shown on each item, with the collection date. What the team has not yet checked is marked as such. Data may be late, wrong or changed at the source.', 'Found an error or have a better source? Use the “Suggest a correction” button in the footer of every page. The same button is how you ask to remove data about you.'] },
      { h: 'No warranty', p: ['The site is provided “as is”. We do not guarantee that data is accurate, complete or current, or that the site works without interruption. The content is informational and does not replace official consultation, technical opinion or legal advice.'] },
      { h: 'Limit of liability', p: ['To the extent the law allows, the project and its volunteers are not liable for indirect damages or for decisions made based on the site content. Nothing in these terms excludes rights that Brazilian law does not allow to be excluded, such as consumer rights where they apply.'] },
      { h: 'Ownership and licences', p: ['The site code is open, in the project repository on GitHub. Each third-party data item, image or text follows the licence and rights of its source, shown on the item. Names and marks mentioned belong to their owners.'] },
      { h: 'Ending use', p: ['You can stop using the site and ask for your data to be removed at any time. We may suspend an account that breaks these terms.'] },
      { h: 'Changes and governing law', p: ['We may update these terms, with a new date on this page. These terms are governed by Brazilian law. The venue is the user’s home court when the user is a consumer, or the court of the district of Poços de Caldas, Minas Gerais, in other cases.'] },
    ],
  },
}
