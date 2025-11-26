## 📄 PRD — MVP

**Sistema Integrado de Dados para acompanhamento e orientação dos Products Manager (PM) para produtização mais eficiente**

### 1. Visão Geral

**Resumo:**
Criar um sistema web seguro que centralize dados tudo em um lugar só:

* Chat com IA focado em **explicar** e **organizar** informações (não dar diagnóstico).
* Primeira camada de orquestrador de agentes especialistas.
* Segunda camada de um agente que trás o contexto do PM entendendo quem ele é para ter um contexto que será passado para os agentes especialistas
* Terceira camada de uma mémoria que será salva como contexto para as próximas interações

**Público-alvo inicial (MVP):**

* **Product Manager**

---

### 2. Problema & Objetivos

**Problema principal:**

* Fornecimentos dos dados estruturados para dar insights e entendimento agil e tempestivo para os PM's

**Objetivos do MVP:**

1. **Centralizar** os dados tudo em um lugar só.
2. **Oferecer um painel para acompanhamento da memória** que mostre evolução de contexto e interações ao longo do tempo.
4. **Permitir perguntas em linguagem natural** sobre a principalidade e o conversacional (via IA), com forte ênfase em segurança, e fornecimentos de dados estruturados parao PM.
5. Criar base técnica sólida para, no futuro, adicionar **agentes mais sofisticados** (alertas inteligentes, predições, etc.).

---

### 3. Escopo do MVP

#### 3.1. Escopo IN (MVP)

**Épico A — Chat com IA**

* Chat protegido por login, com:

  * Prompt de sistema **super restritivo**:

    * “Não fazer diagnóstico”
    * “Não prescrever medicação”
    * “Explicar termos, resumir histórico, organizar informação, sugerir perguntas para o PM.”
* Capacidade de:

  * Resumir necessidades longo do tempo (“Como o likert nos últimos 3 meses?”).
  * Orquestrar os agentes especialistas para obter as informações com mais acurácia.

* RAG (MVP):

  * Indexação de textos estruturados:

    * Notas de consultas.
    * Campos textuais de exames.
    * Observações de medicações.
  * Fonte de verdade: banco + índice vetorial simples.
  * Uso de LangChain.js para orquestrar RAG.

**Épico E — Segurança, Conta & Acesso**

* Autenticação (e-mail + senha).
* Perfis:

  * Product Manager
* Controles básicos de acesso:

  * Só ver dados do produto associado ao PM.

---

#### 3.2. Escopo OUT (para versões futuras)

* Integração com dispositivos IoT (smartwatch, medidores de pressão etc.).
* Aplicativos mobile nativos (Android/iOS) — MVP será PWA-ready.
* Múltiplos PM's.

---

### 4. Personas & Casos de Uso Principais

**Persona 1 — Product Manager (principal)**

* Realiza perguntas a serem respondidas no Chat com IA

**User Stories principais (MVP):**

1. “Como Product Manager, quero realizar perguntas para responder sobre o meu produto.”
2. “Como Product Manager, quero receber respostas concisas e confiaveis para dar insights para evoluir meu produto.”

---

### 5. Requisitos Funcionais (alto nível)

**RF-01** — Dashboard com a memória ao longo do tempo.
**RF-02** — Módulo de Chat com IA, incluindo trilha de auditoria (logs de perguntas/respostas).
**RF-03** — Autenticação e autorização básica.
**RF-04** — Logging e monitoramento básico (request logs, erros).

---

### 6. Requisitos Não Funcionais

* **Segurança:**

  * Criptografia em repouso (dados sensíveis).
  * TLS em trânsito.
  * Segredos em Key Vault.
  * Logs com anonimização de PII em contextos de IA (se possível).
* **Disponibilidade:** 99% (MVP).
* **Performance:**

  * Resposta do chat < 10s na média.
  * Carregamento de dashboards < 3s em uso típico.
* **Escalabilidade:**

  * Arquitetura preparada para escalar horizontalmente (container/Functions).
* **Privacidade/Compliance:**

  * Alinhamento com LGPD (base legal: consentimento explícito).
  * Nenhum modelo LLM deve usar dados para re-treino (configurado em provider).

---

### 7. Arquitetura & Stack Proposta (MVP)

> 🎯 Foco: **não overengineering**. Começar com um **monólito modular** + serviços específicos de IA/Jobs separados.

**Frontend:**

* **Next.js + TypeScript**
* **Tailwind CSS** + biblioteca de componentes (Radix, shadcn/ui).
* Design moderno:

  * Layout em 3 áreas: menu lateral, conteúdo principal, barra de contexto (chat ou detalhes).
  * Dark/light mode.
  * Gráficos com Recharts ou equivalente.

**Backend (Aplicação):**

* Node.js + TypeScript (NestJS ou Express estruturado).
* Organização em módulos de domínio (DDD light):

  * `patient`
  * `exam`
  * `appointment`
  * `medication`
  * `schedule`
  * `auth`
  * `ai`

**Banco de Dados:**

* **PostgreSQL** (principal).
* Tabelas principais:

  * `context`, `memory`,`chat_logs`.


**Camada de IA:**

* LangChain.js / LlamaIndex.ts para:

  * Indexação de textos (exames, consultas, observações).
  * Construção de RAG com prompts bem definidos.
* Provedor de LLM:

  * Para MVP: OpenAI / Azure OpenAI ou GitHub Models (dependendo de custo & privacidade).
* Vetor DB:

  * Pode começar com Postgres + pgvector ou serviço tipo Azure AI Search / Qdrant gerenciado.

**Infraestrutura:**

* Deploy em:

  * Azure Container Apps ou App Service para o monólito.
  * Job separado (Azure Functions) para:

    * Processar uploads.
    * Rodar jobs de lembretes.
* Infra provisão:

  * Terraform (MVP: descrever resources principais; detalhar depois).

---

### 8. Estratégia de IA & Engenharia de Prompt (MVP)

**Objetivo da IA:**
Ajudar a **responder, direcionar e explicar** informações dos dados do produto do PM. Não substituir PM, diagnóstico ou emergência.

**Padrão de prompt (CTIO):**

1. **Context**

   * Trechos relevantes para saber com é o PM.

2. **Task**

   * “Explique de forma simples”, “Compare períodos”, “Resuma para um PM”, etc.

3. **Instructions** (crítico p/ segurança):

   * Não fornecer respostas sem ter certeza.
   * Não ajustar os dados.

4. **Output format**

   * Estrutura clara:

     * Resumo
     * Pontos de atenção
     * Sugestões de perguntas para o PM
     * Aviso de segurança

**Exemplo de system prompt (resumido):**

> “Você é um assistente especializado em organização e explicação de dados para os PM's.
> Não faça diagnósticos, não prescreva, não sugira alteração de medicações. Seu papel é resumir, explicar termos técnicos e sugerir perguntas para o médico.
> Sempre inclua um aviso para procurar o médico e, em casos graves, reforçar a necessidade de atendimento de emergência.”

---

### 9. Métricas de Sucesso (para MVP)

* **Adoção:**

  * Nº de usuários ativos semanais (familiares).
  * Nº de exames/consultas cadastrados por mês.

* **Engajamento do produto:**

  * % de doses marcadas como “tomadas” no horário.
  * Redução de doses esquecidas (medida qualitative via feedback).

* **Uso da IA:**

  * Nº de sessões de chat por semana.
  * Avaliação subjetiva (NPS/CSAT) da utilidade do chat.

* **Qualidade percebida:**

  * Feedback de pelo menos 1–2 médicos que utilizem o painel como apoio.

---

### 10. Roadmap Resumido

* **MVP (0–3 meses):**

  * Chat com IA.
  * Autenticação e segurança mínima viável.

---

## 🧱 ADR 001 — Arquitetura do Back-end (Monólito Modular vs Microservices)

**Título:**
Escolha de arquitetura backend para o MVP: **Monólito Modular** em vez de Microservices.

**Contexto:**
O projeto tem ambição de longo prazo (escalabilidade, múltiplos pacientes, integrações com hospitais, IA agentic). O prompt original sugere arquitetura de microsserviços orientada a DDD e SOLID.

Entretanto, o time atual e o escopo MVP precisam de **velocidade de entrega** e **simplicidade operacional**, sem perder a possibilidade de evoluir.

**Decisão:**
Para o MVP, adotaremos um **Monólito Modular em Node.js + TypeScript**, com camadas bem definidas e modularização forte por domínio (paciente, exames, medicação, IA, agendamento).

* Um único código-base backend.
* Módulos de domínio isolados logicamente, compartilhando uma única base de dados.
* Estrutura já preparada para, no futuro, extrair módulos em serviços independentes.

**Justificativas:**

1. **Velocidade de entrega:**

   * Menos overhead de orquestração, CI/CD, observabilidade e comunicação entre serviços.
2. **Complexidade reduzida:**

   * Menos pontos de falha.
   * Debug mais simples.
3. **Equipe enxuta:**

   * Ideal para um time pequeno que precisa validar produto rapidamente.
4. **Evolução futura preservada:**

   * Se os domínios estiverem bem desenhados (DDD light), é possível extrair `exam-service`, `notification-service` etc. em microservices quando necessário.

**Consequências:**

* **Positivas:**

  * Time-to-market menor.
  * Menos custo infra inicial.
  * Menos complexidade cognitiva.

* **Negativas:**

  * Escalabilidade por domínio será limitada no início (escalamos o monólito como um todo).
  * Limita, em um primeiro momento, a adoção de stacks diferentes por serviço.

**Status:**
✅ Aprovado para o MVP.
🔁 Revisar esta decisão quando:

* Número de pacientes/usuários crescer significativamente.
* Requisitos de performance de IA e ingestão de dados se tornarem mais complexos.

---

### Contexto de resposta do Chat IA para o PM

- Objetivo: fornecer ao Product Manager respostas explicativas, organizadas e acionáveis sobre os dados do produto, sem emitir diagnósticos ou recomendações fora do escopo de produto.
- Comportamento esperado:
  - Não formular diagnósticos ou prescrever ações médicas/legais/financeiras.
  - Priorizar clareza, concisão e estrutura.
  - Indicar incertezas e fontes de dados quando aplicável.
  - Sugerir perguntas de seguimento para orientar o PM.

Exemplo de system prompt (para o orquestrador de IA):
> "Você é um assistente para Product Managers focado em explicar, organizar e resumir informações dos dados do produto. Não faça diagnósticos nem prescreva ações que exijam autoridade de especialistas externos. Sempre indique limitações e, quando fizer suposições, identifique-as claramente. Mantenha as respostas objetivas, concisas e estruturadas."

Formato padrão de saída (sempre seguir):
1. Resumo executivo — 2–3 frases.
2. Pontos-chave — listagem curta com evidências/intervalos de dados.
3. Sugestões acionáveis — 1–3 itens (orientadas ao PM, ex.: hipóteses a validar, métricas a acompanhar).
4. Perguntas de seguimento recomendadas — para guiar a próxima interação.
5. Aviso de segurança / limitações — quando aplicável (ex.: "dados incompletos", "verificar fonte X").

Auditoria e rastreabilidade:
- Todas as interações devem registrar metadados: user_id, produto_associado, prompt usado (hashed quando necessário), trechos de contexto RAG utilizados, timestamp.
- Evitar expor PII nos logs; anonimizar quando apropriado.

Fim da adição.
