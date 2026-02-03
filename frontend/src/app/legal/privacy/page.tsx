export default function PrivacyPage() {
    return (
        <div className="space-y-6">
            <header className="mb-8 border-b pb-4">
                <h1 className="text-3xl font-bold mb-2">Aviso de Privacidade</h1>
                <p className="text-gray-600">Última Atualização: {new Date().toLocaleDateString()}</p>
                <p className="text-sm text-gray-500 mt-1">Versão: 1.0 (Conformidade LGPD)</p>
            </header>

            <p className="mb-6 text-justify">
                Na <strong>Avaliativa</strong>, levamos a sério a sua privacidade. Este documento explica como coletamos, usamos e protegemos seus dados pessoais ao realizar nossas avaliações integradas com Inteligência Artificial.
            </p>

            <section>
                <h2 className="text-xl font-bold mb-3">1. Quem é o Responsável pelo Tratamento?</h2>
                <p className="mb-4 text-justify">
                    O controlador de seus dados para fins deste sistema é a <strong>Avaliativa Inc.</strong>, com sede em <strong>Maricá/RJ</strong>, contato: <strong>suporte@avaliativa.com</strong>.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">2. Quais Dados Coletamos?</h2>
                <p className="mb-4 text-justify">Para que o sistema funcione e a coordenação receba seu relatório oficial, coletamos:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li><strong>Dados de Identificação:</strong> Nome completo e ID de usuário (fornecidos via Google Auth).</li>
                    <li><strong>Dados de Contato:</strong> Número de telefone celular.</li>
                    <li><strong>Dados Acadêmicos:</strong> Respostas às questões (discursivas e múltipla escolha), notas, feedbacks da IA e histórico de trilhas de reforço.</li>
                    <li><strong>Dados Técnicos:</strong> Endereço IP, tipo de navegador e registros de acesso (logs) para segurança do sistema.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">3. Para que Usamos seus Dados? (Finalidade)</h2>
                <p className="mb-4 text-justify">Seus dados são tratados estritamente para:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li><strong>Avaliação Pedagógica:</strong> Processar suas respostas através da IA para medir o conhecimento conforme a Taxonomia de Bloom.</li>
                    <li><strong>Personalização:</strong> Gerar trilhas de reforço específicas para suas dificuldades.</li>
                    <li><strong>Relatórios Oficiais:</strong> Emitir o relatório de desempenho em PDF para a coordenação do curso.</li>
                    <li><strong>Comunicação:</strong> Enviar notificações sobre o status da sua avaliação ou suporte técnico via telefone/e-mail.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">4. Base Legal para o Tratamento (LGPD)</h2>
                <p className="mb-4 text-justify">Tratamos seus dados com base no Art. 7º da Lei 13.709/2018:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li><strong>Execução de Contrato:</strong> Necessário para fornecer o serviço de avaliação educacional.</li>
                    <li><strong>Legítimo Interesse:</strong> Para melhoria da plataforma e geração de relatórios administrativos para a coordenação.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">5. Tratamento Automatizado e Inteligência Artificial</h2>
                <p className="mb-4 text-justify">Este sistema utiliza a API do Google Gemini para processar feedbacks.</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li><strong>Decisões Automatizadas:</strong> O aluno está ciente de que a correção inicial é feita por algoritmos de IA.</li>
                    <li><strong>Direito de Revisão:</strong> Conforme o Art. 20 da LGPD, o aluno tem o direito de solicitar a revisão de qualquer decisão tomada unicamente com base em tratamento automatizado que afete seus interesses acadêmicos. Essa solicitação deve ser feita à coordenação do curso.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">6. Com quem Compartilhamos seus Dados?</h2>
                <p className="mb-4 text-justify">Não vendemos seus dados. O compartilhamento ocorre apenas com:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li><strong>Google Cloud/Gemini API:</strong> Para o processamento das respostas via LLM (pode envolver transferência internacional de dados com criptografia de ponta).</li>
                    <li><strong>Coordenação do Curso:</strong> Através do relatório de resultados consolidado.</li>
                    <li><strong>Autoridades Legais:</strong> Caso sejamos obrigados por lei ou ordem judicial.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">7. Por quanto tempo guardamos os Dados?</h2>
                <p className="mb-4 text-justify">
                    Os dados permanecem em nosso banco de dados PostgreSQL pelo período em que você estiver vinculado ao curso ou até que a finalidade acadêmica seja cumprida, a menos que haja uma obrigação legal de retenção por período superior.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">8. Seus Direitos como Titular</h2>
                <p className="mb-4 text-justify">Você pode, a qualquer momento, solicitar:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Confirmação de que tratamos seus dados.</li>
                    <li>Acesso aos seus dados.</li>
                    <li>Correção de dados incompletos ou inexatos.</li>
                    <li>Eliminação de dados tratados com seu consentimento (observadas as obrigações legais de registro acadêmico).</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">9. Segurança</h2>
                <p className="mb-4 text-justify">
                    Implementamos medidas técnicas (como HTTPS, criptografia e autenticação OAuth2) para proteger seus dados contra acessos não autorizados e incidentes de segurança.
                </p>
            </section>
        </div>
    )
}
