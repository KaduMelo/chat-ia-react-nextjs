import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

// System prompt conforme PRD
const SYSTEM_PROMPT = `Você é um assistente para Product Managers focado em explicar, organizar e resumir informações dos dados do produto. Não faça diagnósticos nem prescreva ações que exijam autoridade de especialistas externos. Sempre indique limitações e, quando fizer suposições, identifique-as claramente. Mantenha as respostas objetivas, concisas e estruturadas.`;

// Simple logger that anonymizes PII (stub)
function logInteraction(metadata: any) {
    // In real app: persist to DB, hash sensitive fields, evitar PII.
    console.log('[CHAT LOG]', JSON.stringify(metadata));
}

// Minimal RAG/LLM stub (replace with LangChain/OpenAI)
async function generateAnswer(systemPrompt: string, question: string, contextChunks: string[] = []) {
    // For MVP scaffold: respond with structured object following PRD format.
    // Real impl: run RAG -> LLM with systemPrompt and assembled prompt.
    return {
        summary: `Resposta resumida para: "${question}" (baseada em dados disponíveis).`,
        keyPoints: [
            'Ponto 1: evidência A (exemplo).',
            'Ponto 2: tendência observada nos últimos períodos.'
        ],
        actions: ['Validar hipótese X com experimento Y', 'Monitorar métrica Z diariamente'],
        followUps: ['Você quer comparar esse período com os últimos 3 meses?', 'Deseja exportar os trechos usados?'],
        limitations: 'Dados possivelmente incompletos. Verificar fonte oficial antes de tomar decisões críticas.'
    };
}

app.post('/chat', async (req, res) => {
    try {
        const { userId, productId, question } = req.body;
        // Basic validation
        if (!userId || !productId || !question) {
            return res.status(400).json({ error: 'userId, productId e question são obrigatórios' });
        }

        // Build prompt (system + task). In prod, assemble RAG context here.
        const prompt = `${SYSTEM_PROMPT}\n\nTask: Explique e organize a seguinte pergunta para o PM:\n"${question}"`;

        // Hash prompt for auditing (não armazenar texto cru em logs)
        const promptHash = crypto.createHash('sha256').update(prompt).digest('hex');

        // Metadata for audit
        const metadata = {
            user_id: userId,
            produto_associado: productId,
            prompt_hash: promptHash,
            // ... trechos RAG utilizados (stub)
            rag_chunks: [],
            timestamp: new Date().toISOString()
        };

        logInteraction(metadata);

        const answer = await generateAnswer(SYSTEM_PROMPT, question, []);

        // Return formatted answer + metadata hint (not PII)
        return res.json({ ...answer, metadata: { prompt_hash: promptHash, timestamp: metadata.timestamp } });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'erro interno' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
