import Link from "next/link";

export default function TermsPage() {
    return (
        <div className="space-y-6">
            <header className="mb-8 border-b pb-4">
                <h1 className="text-3xl font-bold mb-2">Termos de Uso</h1>
                <p className="text-gray-600">Última atualização: {new Date().toLocaleDateString()}</p>
            </header>

            <section>
                <h2 className="text-xl font-bold mb-3">1. Objeto do Serviço</h2>
                <p className="mb-4 text-justify">
                    A <strong>Avaliativa</strong> é uma ferramenta de tecnologia educacional que utiliza modelos de linguagem de grande escala (LLM - Google Gemini) para:
                </p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Gerar avaliações baseadas na Taxonomia de Bloom.</li>
                    <li>Processar e corrigir respostas discursivas e de múltipla escolha.</li>
                    <li>Fornecer feedbacks pedagógicos e sugestões de trilhas de reforço automatizadas.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">2. Acesso e Identificação</h2>
                <p className="mb-4 text-justify">Para utilizar a plataforma, o usuário deve:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Realizar login através de uma Conta do Google válida.</li>
                    <li>Fornecer Nome Completo e Número de Telefone para fins de registro acadêmico e emissão de relatórios. O usuário é responsável pela veracidade dos dados fornecidos e pela segurança de sua conta.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">3. Natureza da Inteligência Artificial (Limitação de Responsabilidade)</h2>
                <p className="mb-4 text-justify">O usuário declara estar ciente de que:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Os feedbacks e correções são gerados de forma automatizada por IA. Embora utilizemos prompts avançados de engenharia, sistemas de IA podem apresentar imprecisões ("alucinações").</li>
                    <li>A plataforma serve como uma ferramenta de apoio pedagógico. O resultado final deve ser validado pela coordenação do curso ou corpo docente responsável.</li>
                    <li>Não nos responsabilizamos por interpretações subjetivas da IA ou por falhas temporárias na API do Google Gemini.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">4. Direito à Revisão Humana (Art. 20 da LGPD)</h2>
                <p className="mb-4 text-justify">
                    Em conformidade com a Lei Geral de Proteção de Dados (LGPD), o usuário tem o direito de solicitar a revisão por uma pessoa natural de decisões tomadas unicamente com base em tratamento automatizado de dados que afetem seus interesses acadêmicos.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">5. Propriedade Intelectual</h2>
                <p className="mb-4 text-justify">
                    Todo o código-fonte, design, logotipos e a lógica dos prompts de IA são de propriedade exclusiva da <strong>Avaliativa Inc.</strong> As questões geradas pela IA são destinadas exclusivamente ao uso pessoal do aluno dentro do contexto da avaliação acadêmica, sendo proibida sua comercialização.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">6. Conduta do Usuário</h2>
                <p className="mb-4 text-justify">É estritamente proibido:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Tentar burlar o sistema de correção via Prompt Injection (instruções ocultas nas respostas discursivas).</li>
                    <li>Utilizar scripts ou robôs para realizar as avaliações.</li>
                    <li>Inserir conteúdo ofensivo, ilegal ou difamatório nos campos de resposta.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">7. Relatórios e Compartilhamento de Dados</h2>
                <p className="mb-4 text-justify">O usuário consente que:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Seus dados de desempenho, respostas e feedbacks serão consolidados em um relatório oficial (PDF) a ser entregue à coordenação do curso.</li>
                    <li>Os dados de identificação e respostas serão processados pela infraestrutura do Google (API Gemini), que pode envolver transferência internacional de dados seguindo protocolos de segurança.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">8. Privacidade e Proteção de Dados</h2>
                <p className="mb-4 text-justify">
                    O tratamento de dados pessoais é regido pelo nosso Aviso de Privacidade, disponível em <Link href="/legal/privacy" className="text-blue-600 hover:underline">Política de Privacidade</Link>. A plataforma utiliza cookies estritamente necessários para autenticação e funcionamento do sistema.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">9. Modificações e Encerramento</h2>
                <p className="mb-4 text-justify">
                    Reservamo-nos o direito de alterar estes termos a qualquer momento. Mudanças significativas serão notificadas na tela principal do sistema. O descumprimento destes termos poderá resultar na suspensão imediata do acesso do usuário.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">10. Foro e Legislação Aplicável</h2>
                <p className="mb-4 text-justify">
                    Estes termos são regidos pelas leis da República Federativa do Brasil, em especial a LGPD (Lei 13.709/2018). Fica eleito o foro da comarca de <strong>Maricá/RJ</strong> para dirimir quaisquer controvérsias.
                </p>
            </section>
        </div>
    )
}
