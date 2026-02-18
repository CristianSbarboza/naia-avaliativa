import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GenerateAssessmentDto } from './dto/generate-assessment.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async generateQuestions(config: GenerateAssessmentDto) {
    const { topic, difficulty, type, totalQuestions, mixedConfig, institution, course, classes } = config;

    let typeInstruction = '';
    if (type === 'MULTIPLE_CHOICE') {
      typeInstruction = `- ${totalQuestions} Multiple choice questions.`;
    } else if (type === 'DISCURSIVE') {
      typeInstruction = `- ${totalQuestions} Discursive questions.`;
    } else if (type === 'MIXED' && mixedConfig) {
      typeInstruction = `
      - ${mixedConfig.discursiveCount} Discursive questions.
      - ${mixedConfig.multipleChoiceCount} Multiple choice questions.
      `;
    }

    const context = `
      Institution: ${institution || 'N/A'}
      Course: ${course || 'N/A'}
      Classes: ${classes?.join(', ') || 'N/A'}
    `;

    let exampleJson = '';
    if (type === 'MULTIPLE_CHOICE') {
      exampleJson = `
      {
        "questions": [
          {
            "type": "MULTIPLE_CHOICE",
            "content": "Question text...",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Option A",
            "bloomLevel": "REMEMBER"
          }
        ]
      }`;
    } else if (type === 'DISCURSIVE') {
      exampleJson = `
      {
        "questions": [
          {
            "type": "DISCURSIVE",
            "content": "Explain concept X...",
            "bloomLevel": "UNDERSTAND",
            "options": [],
            "correctAnswer": null
          }
        ]
      }`;
    } else {
      exampleJson = `
      {
        "questions": [
          {
            "type": "MULTIPLE_CHOICE",
            "content": "Question text...",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Option A",
            "bloomLevel": "REMEMBER"
          },
          {
            "type": "DISCURSIVE",
            "content": "Explain concept X...",
            "bloomLevel": "UNDERSTAND"
          }
        ]
      }`;
    }

    const prompt = `
      Create an assessment for the following context:
      ${context}

      Topic: "${topic}"
      Difficulty Level: "${difficulty}" (Adjust the complexity of questions and vocabulary accordingly).

      Requirements:
      ${typeInstruction}
      - STRICTLY follow the question count and type requested above.
      - Do NOT generate questions of types not requested.
      - For multiple choice questions, provide 4 options and indicate the correct answer.
      
      Example of expected JSON response:
      ${exampleJson}
      
      Valid Bloom Levels: "REMEMBER", "UNDERSTAND", "APPLY", "ANALYZE", "EVALUATE", "CREATE". Use exactly these uppercase strings.
      IMPORTANT: Return ONLY the JSON object. Do not include markdown formatting like \`\`\`json ... \`\`\`.
    `;

    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      });
      const response = await result.response;
      const text = response.text();

      // Cleanup and extraction
      const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
      const finalJson = jsonMatch ? jsonMatch[0] : jsonString;

      const parsed = JSON.parse(finalJson);

      // Sanitization to ensure enum validity
      const validBloomLevels = ["REMEMBER", "UNDERSTAND", "APPLY", "ANALYZE", "EVALUATE", "CREATE"];
      if (parsed.questions) {
        parsed.questions = parsed.questions.map((q: any) => {
          let level = q.bloomLevel ? q.bloomLevel.toUpperCase() : "REMEMBER";
          // Map common misconceptions if necessary, or default to REMEMBER
          if (!validBloomLevels.includes(level)) {
            if (level.includes("REMEMBER")) level = "REMEMBER";
            else if (level.includes("UNDERSTAND")) level = "UNDERSTAND";
            else if (level.includes("APPLY")) level = "APPLY";
            else if (level.includes("ANALYZE")) level = "ANALYZE";
            else if (level.includes("EVALUATE")) level = "EVALUATE";
            else if (level.includes("CREATE")) level = "CREATE";
            else level = "REMEMBER";
          }
          return { ...q, bloomLevel: level };
        });
      }
      return parsed;
    } catch (error: any) {
      this.logger.error('Error generating questions', error.stack);

      if (true) {
        this.logger.warn(`API Error(${error?.status || 'Unknown'}). Returning mock questions for development.`);
        return {
          questions: [
            {
              type: 'MULTIPLE_CHOICE',
              content: '[MOCK] Qual é a capital do Brasil?',
              options: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'],
              correctAnswer: 'Brasília',
              bloomLevel: 'REMEMBER'
            },
            {
              type: 'MULTIPLE_CHOICE',
              content: '[MOCK] Quem descobriu o Brasil?',
              options: ['Colombo', 'Cabral', 'Vespuccio', 'Magalhães'],
              correctAnswer: 'Cabral',
              bloomLevel: 'REMEMBER'
            },
            {
              type: 'DISCURSIVE',
              content: '[MOCK] Explique a importância da água.',
              bloomLevel: 'UNDERSTAND',
              options: [],
              correctAnswer: null
            }
          ]
        };
      }

      throw new Error('Failed to generate questions');
    }
  }

  async evaluateSubmission(submission: any) {
    const questionsAndAnswers = submission.answers.map((ans: any) => {
      const question = submission.assessment.questions.find((q: any) => q.id === ans.questionId);
      return `
ID: ${question.id}
Question: ${question.content}
Type: ${question.type}
Weight: ${question.weight !== null ? question.weight : 'Auto-distributed'}
Bloom Level: ${question.bloomLevel}
Student Answer: ${ans.studentAnswer}
Correct Answer (Reference for AI): ${question.correctAnswer || 'N/A'}
`;
    }).join('\n---\n');

    const prompt = `
# ROLE
Você é um Auditor Acadêmico e Especialista em IA Educacional. Sua tarefa é gerar um Relatório de Avaliação Integrada detalhado para a coordenação de curso, consolidando dados de desempenho, lógica pedagógica e conformidade legal.

# CONTEXTO
Aluno: ${submission.student.name}
Telefone: ${submission.student.phone || 'Não informado'}
Data: ${new Date().toLocaleDateString('pt-BR')}
Avaliação: ${submission.assessment.title}

# DADOS DA SUBMISSÃO
${questionsAndAnswers}

# INSTRUÇÕES DE SAÍDA
Gere um JSON com a seguinte estrutura:
{
  "score": number, // Nota de 0 a 100 calculated by you based on weights.
  "report": string, // The markdown report.
  "correctionDetails": [ // Array detailed correction for system use
    {
      "questionId": "string",
      "isCorrect": boolean
    }
  ]
}

# ESTRUTURA DO RELATÓRIO (para o campo 'report')
1. CABEÇALHO INSTITUCIONAL
   - Nome da Instituição: Plataforma Avaliativa Infinite
   - Identificação do Aluno: ${submission.student.name}
   - Contato: ${submission.student.phone || 'Não informado'}
   - Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}
   - Versão do Algoritmo de Avaliação: V1.0 (Bloom-Gen-Reforce)

2. RESUMO DO DESEMPENHO
   - Nota Geral: [Nota calculada]% (Porcentagem de aproveitamento)
   - Níveis de Bloom Atingidos: (Descrever quais níveis o aluno dominou: Lembrar, Compreender, Aplicar, etc.)

3. ORIENTAÇÃO DO PROCESSO AVALIATIVO (LOGICA DA IA)
   - Descreva brevemente que a avaliação foi gerada por modelos de linguagem de grande escala (LLM), utilizando a metodologia da Taxonomia de Bloom para equilibrar competências cognitivas básicas e superiores.
   - Explique que o feedback e a trilha de reforço foram gerados dinamicamente com base nas lacunas identificadas nas questões discursivas e de múltipla escolha.

4. DETALHAMENTO DA AVALIAÇÃO
   - Liste cada questão, a resposta do aluno e a justificativa da correção feita pela IA e se está correta ou não.

5. TERMO DE CONFORMIDADE LGPD (OBRIGATÓRIO)
   "Este relatório e todo o processamento de dados realizado para esta avaliação estão em estrita conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD - Lei nº 13.709/2018).
   
   O tratamento dos dados pessoais (Nome, Telefone, Histórico de Respostas) ocorre sob a base legal de Execução de Contrato e Legítimo Interesse para fins educacionais (Art. 7º, incisos V e IX). 
   
   Garantimos que:
   - Os dados são utilizados exclusivamente para o fornecimento do feedback pedagógico e relatórios de coordenação.
   - Não há compartilhamento de dados pessoais com terceiros sem consentimento explícito.
   - O aluno possui o direito de solicitar a revisão de decisões tomadas unicamente por tratamento automatizado (Art. 20 da LGPD)."

6. ASSINATURA DIGITAL DO SISTEMA
   - Gerado por Plataforma Avaliativa Infinite via Google Gemini API.
    `;

    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      });
      const response = await result.response;
      const text = response.text();

      try {
        // Attempt to clean code blocks if present
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        // Regex fallback to extract JSON object if there is extra text
        const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
        const finalJson = jsonMatch ? jsonMatch[0] : jsonString;

        return JSON.parse(finalJson);
      } catch (parseError) {
        this.logger.error('JSON Parse Error for Evaluation', parseError);
        this.logger.debug('Raw AI Output:', text);
        throw new Error('Invalid JSON format from AI');
      }
    } catch (error: any) {
      this.logger.error('Error evaluating submission', error.stack);
      throw error; // Propagate error to trigger fallback in SubmissionsService
    }
  }
}
