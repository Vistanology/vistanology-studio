import { Seo } from '../components/Seo';
import { PageIntro } from '../components/PageIntro';

export function PrivacyPage() {
  return (
    <>
      <Seo title="Privacidade" description="Entenda como o Vistanology Medical Studio e o Agenda & Contratos armazenam projetos, clientes, reuniões e documentos no seu navegador." path="/privacidade" />
      <PageIntro
        eyebrow="Privacidade"
        title="Seus projetos ficam no seu navegador."
        description="O Studio e o Agenda & Contratos funcionam localmente nesta versão. Não há conta, banco de dados remoto, analytics ou envio automático dos dados para a Vistanology."
        aside="Não inclua dados de pacientes nos projetos."
      />

      <section className="section privacy-section">
        <div className="container privacy-content">
          <article>
            <span>01</span><div><h2>Projetos, versões e contatos</h2><p>Nome do profissional, textos, cores, serviços, dados de contato e as versões salvas no histórico ficam no armazenamento local do navegador. Eles não são transmitidos para um servidor pelo Studio. Limpar os dados do site ou usar outro navegador remove o acesso aos projetos e às suas versões.</p></div>
          </article>
          <article>
            <span>02</span><div><h2>Fotos enviadas</h2><p>A imagem escolhida é redimensionada e convertida localmente no dispositivo antes de ser incorporada ao projeto. Use apenas fotografias que você tenha autorização para utilizar e evite imagens que identifiquem pacientes.</p></div>
          </article>
          <article>
            <span>03</span><div><h2>Importação e exportação</h2><p>O arquivo JSON reúne o conteúdo editável do projeto, incluindo a foto incorporada. O HTML exportado também é autônomo. Ao compartilhar ou publicar esses arquivos, você passa a controlar os dados e imagens que eles contêm.</p></div>
          </article>
          <article>
            <span>04</span><div><h2>Agenda e contratos</h2><p>Clientes, reuniões, propostas e contratos do módulo Agenda & Contratos também ficam no armazenamento local. O agendamento público e o aceite digital são demonstrações no mesmo navegador, sem autenticação, notificação ou assinatura eletrônica certificada. Use somente dados fictícios nesta versão.</p></div>
          </article>
          <article>
            <span>05</span><div><h2>Dados de pacientes</h2><p>O produto não foi projetado para receber prontuários, exames, sintomas ou qualquer informação clínica. Não utilize o editor para inserir dados de saúde. Um projeto real com essas necessidades exigiria arquitetura, contratos e controles específicos.</p></div>
          </article>
          <article>
            <span>06</span><div><h2>Cookies e conteúdo externo</h2><p>Esta versão não instala cookies próprios, pixels de publicidade ou ferramentas de analytics. O Studio carrega suas fontes e fotografias localmente. Links de telefone, WhatsApp, e-mail e Instagram só levam a serviços externos quando o visitante decide acessá-los.</p></div>
          </article>
          <article>
            <span>07</span><div><h2>Direitos e atualizações</h2><p>Esta página descreve o comportamento técnico observável da versão atual. Antes da publicação comercial, o texto deverá ser revisado e complementado com os canais e responsáveis reais da operação.</p></div>
          </article>
        </div>
      </section>
    </>
  );
}
