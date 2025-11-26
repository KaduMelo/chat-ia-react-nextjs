# Chat IA — MVP (scaffold)

Run locally:

1. Install
   - npm install

2. Dev
   - npm run dev
   - Opens Next.js frontend at http://localhost:3000 and backend at http://localhost:4000

Notes:
- Backend /chat é um stub que aplica o system prompt do PRD e retorna formato exigido.
- Substituir generateAnswer por pipeline RAG + LLM (LangChain.js + OpenAI/Azure) e persistir logs em DB conforme PRD.

### Instalação de libs apenas no contexto do projeto

Boas práticas rápidas:
- Sempre rode os comandos a partir da raiz do projeto (onde está o package.json).
- Não use a flag -g (global) se quer que a lib fique apenas no projeto.
- Use dependências de produção com `npm install <pkg>` e dependências de desenvolvimento com `npm install -D <pkg>` (ou `--save-dev`).
- Use `npx <bin>` (ou `pnpm dlx` / `yarn dlx`) para executar CLIs sem instalar globalmente.
- Mantenha node_modules no .gitignore; commit o package.json e package-lock.json / pnpm-lock.yaml / yarn.lock para reprodutibilidade.

Exemplos (npm):
```bash
# inicializar (se ainda não tiver)
npm init -y

# instalar uma dependência de produção (fica em node_modules e em package.json)
npm install express cors

# instalar uma dependência de desenvolvimento
npm install -D typescript ts-node-dev @types/node

# executar binários sem instalar globalmente
npx tsc --version
npx ts-node-dev server/src/index.ts
```

Notas:
- Para múltiplos projetos no mesmo repositório, considere npm workspaces ou pnpm workspace.
- Para travar versões de node/npm e garantir ambientes iguais, use Volta ou nvm e registre a versão no README.
- Locks (package-lock.json / pnpm-lock.yaml / yarn.lock) garantem que outros desenvolvedores instalem as mesmas versões.
