# Voz Ativa Backend

Backend em **Node.js + Express + PostgreSQL** para salvar e consultar dados do projeto Voz Ativa no banco de dados PostgreSQL do Render.

## Recursos implementados

O backend fornece uma API REST para registrar denúncias identificadas por aluno, consultar ocorrências, atualizar status e obter estatísticas administrativas. A estrutura foi preparada para persistir os dados imediatamente no PostgreSQL configurado por `DATABASE_URL`.

| Recurso | Descrição |
|---|---|
| Conexão PostgreSQL | Usa `pg.Pool` com SSL habilitado automaticamente para Render. |
| Migração de banco | Script `npm run db:migrate` cria tabelas e índices necessários. |
| Denúncias identificadas | `studentName` e `studentGrade` são obrigatórios. |
| Estatísticas administrativas | Inclui totais por status, série, idade, turma e hora mais frequente. |
| Segurança básica | Usa `helmet`, `cors`, validação de entrada com `zod` e `.env` fora do versionamento. |

## Configuração local

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Configure a variável abaixo no `.env`:

```bash
DATABASE_URL=postgresql://usuario:senha@host:5432/nome_do_banco
```

> Não envie o arquivo `.env` para GitHub. Ele contém dados sensíveis e já está protegido pelo `.gitignore`.

## Instalação

```bash
npm install
```

## Testar conexão com o PostgreSQL

```bash
npm run db:test
```

## Aplicar migrações

```bash
npm run db:migrate
```

## Rodar o servidor

```bash
npm run dev
```

Em produção:

```bash
npm start
```

## Endpoints principais

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/health` | Verifica se API e banco estão conectados. |
| `POST` | `/api/reports` | Cria uma nova denúncia. |
| `GET` | `/api/reports` | Lista denúncias com filtros opcionais. |
| `GET` | `/api/reports/:id` | Consulta uma denúncia específica. |
| `PATCH` | `/api/reports/:id/status` | Atualiza o status de uma denúncia. |
| `GET` | `/api/reports/stats` | Retorna estatísticas administrativas. |

## Exemplo de criação de denúncia

```bash
curl -X POST http://localhost:3001/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "studentName": "Maria Silva",
    "studentGrade": "8º ano",
    "studentAge": 13,
    "classGroup": "8A",
    "category": "convivencia",
    "title": "Relato de ocorrência no intervalo",
    "description": "A aluna relatou uma situação de conflito recorrente durante o intervalo.",
    "location": "Pátio",
    "priority": "media"
  }'
```

## Variáveis para configurar no Render

No serviço backend do Render, configure pelo menos:

| Variável | Valor recomendado |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Render define automaticamente; não é obrigatório fixar. |
| `DATABASE_URL` | URL interna do PostgreSQL quando backend e banco estão no Render. |
| `CORS_ORIGIN` | Domínio do frontend, por exemplo `https://seu-frontend.onrender.com`. |

Quando o backend estiver hospedado no Render junto do banco, prefira usar a **Internal Database URL**. Para rodar localmente, use a **External Database URL**.
