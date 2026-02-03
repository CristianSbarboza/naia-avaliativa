export default function CookiesPage() {
    return (
        <div className="space-y-6">
            <header className="mb-8 border-b pb-4">
                <h1 className="text-3xl font-bold mb-2">Declaração de Cookies</h1>
                <p className="text-gray-600">Última Atualização: {new Date().toLocaleDateString()}</p>
            </header>

            <p className="mb-6 text-justify">
                Para que a plataforma <strong>Avaliativa</strong> funcione corretamente, utilizamos pequenos arquivos de dados chamados "cookies" no seu dispositivo.
            </p>

            <section>
                <h2 className="text-xl font-bold mb-3">1. O que são cookies?</h2>
                <p className="mb-4 text-justify">
                    Cookies são pequenos arquivos de texto que um site armazena no seu computador ou dispositivo móvel quando você o visita. Eles permitem que o site se "lembre" das suas ações e preferências (como login, idioma e outras configurações de exibição) durante um período de tempo.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">2. Como usamos os cookies?</h2>
                <p className="mb-4 text-justify">
                    Nesta plataforma, utilizamos cookies estritamente para garantir a segurança da sua avaliação e a integridade da sua sessão. Eles são divididos nas seguintes categorias:
                </p>

                <div className="ml-4 space-y-4">
                    <div>
                        <h3 className="text-lg font-semibold mb-2">A. Cookies Estritamente Necessários</h3>
                        <p className="mb-2 text-justify">
                            Esses cookies são essenciais para que você possa navegar no site e usar seus recursos, como acessar áreas seguras (sua prova). Sem eles, o login via Google não funciona.
                        </p>
                        <ul className="list-disc pl-6 space-y-1 mb-2 text-sm text-gray-700">
                            <li><strong>Finalidade:</strong> Autenticação de usuário e proteção contra fraudes.</li>
                            <li><strong>Exemplos:</strong> Tokens de sessão (JWT), cookies de segurança do Google OAuth.</li>
                            <li><strong>Duração:</strong> Sessão ou expiração em 30 dias.</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-2">B. Cookies de Funcionalidade</h3>
                        <p className="mb-2 text-justify">
                            Permitem que o site se lembre de escolhas que você fez para proporcionar uma experiência personalizada.
                        </p>
                        <ul className="list-disc pl-6 space-y-1 mb-2 text-sm text-gray-700">
                            <li><strong>Finalidade:</strong> Lembrar que você já iniciou a avaliação para que não perca o progresso em caso de queda de conexão.</li>
                            <li><strong>Exemplos:</strong> <code>assessment_session_id</code>, <code>theme_preference</code>.</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-2">C. Cookies de Desempenho (Opcional)</h3>
                        <p className="mb-2 text-justify">
                            Podemos utilizar ferramentas como Google Analytics para entender como a plataforma está sendo usada e identificar lentidão no carregamento das questões.
                        </p>
                        <ul className="list-disc pl-6 space-y-1 mb-2 text-sm text-gray-700">
                            <li><strong>Finalidade:</strong> Melhoria da performance do sistema.</li>
                            <li><strong>Nota:</strong> Esses dados são coletados de forma agregada e anônima.</li>
                        </ul>
                    </div>
                </div>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">3. Cookies de Terceiros</h2>
                <p className="mb-4 text-justify">
                    Como utilizamos o Google Gemini API e o Google Login, esses serviços podem definir seus próprios cookies em seu navegador para validar sua identidade e garantir a segurança da comunicação entre o nosso backend (NestJS) e os servidores do Google.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-3">4. Como controlar os cookies?</h2>
                <p className="mb-4 text-justify">
                    Você pode controlar e/ou excluir os cookies como desejar através das configurações do seu navegador (Chrome, Firefox, Safari, etc.). No entanto, esteja ciente de que:
                </p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                    <li>Ao desativar os cookies de autenticação, você não conseguirá realizar a avaliação, pois o sistema não poderá identificar quem você é.</li>
                    <li>Você pode apagar todos os cookies já instalados no seu computador a qualquer momento.</li>
                </ul>
            </section>
        </div>
    )
}
