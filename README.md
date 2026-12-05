# Veredito — Agendamento de Bancas de TCC

Projeto desenvolvido para a disciplina de **Tecnologia de Construção de Software (6º Período)** com React, TypeScript, Bootstrap 5 e JSON Server.

## Integrantes
- Gabriel Vicentte dos Santos Ferreira

## Como executar o projeto

1. Instale as dependências:
```bash
npm install
```

2. Em um terminal, inicie a API simulada (JSON Server na porta 3001):
```bash
npm run api
```

3. Em outro terminal, inicie a aplicação:
```bash
npm run dev
```

4. Para validar a compilação TypeScript e o build de produção:
```bash
npm run build
```

## Usuário de teste

O banco inicial (`db.json`) já vem com a conta da coordenação cadastrada, além de cursos, salas e período letivo. Alunos e professores podem ser criados pelo autocadastro na tela de login ou pelos CRUDs da coordenação.

- **Coordenação:** `ana.flavia@univ.edu.br` | Senha: `123`

## Requisitos implementados

- RF01: Login com validação em `/usuarios` e redirecionamento por perfil (com autocadastro para aluno e professor)
- RF02: CRUD de salas
- RF03: CRUD de períodos letivos
- RF04: CRUD de professores
- RF05: Cadastro de TCC pelo aluno
- RF06: Envio de PDF com registro de versão e metadados em `/arquivos`
- RF07: Validação de arquivo (somente `.pdf` até 20 MB)
- RF08: Histórico de versões do TCC
- RF09: Aprovação ou rejeição de PDF pelo orientador
- RF10: Solicitação de banca examinadora
- RF11: Verificação de conflito de sala em horários sobrepostos
- RF12: Agenda de bancas (visualização em lista e calendário semanal, confirmação, reagendamento e cancelamento)
- RF13: Registro de avaliação e parecer por membro
- RF14: Cálculo de média e resultado final
- RF16: Geração de ata imprimível com assinaturas (bônus)
- RF17: Notificações do usuário (bônus)
- RF18: Painel inicial do aluno e do professor (bônus)

## Estrutura de pastas

```text
src/
├── components/   # Componentes reutilizáveis (Button, Input, Select, Table, Modal, CalendarioBanca, etc.)
├── context/      # Contexto de autenticação (AuthContext)
├── models/       # Interfaces e tipos do MER + funções puras de regra
├── pages/        # Telas da aplicação
├── routers/      # Configuração das rotas (app.routers.tsx)
├── services/     # Comunicação tipada com o JSON Server
└── utils/        # Formatadores de data, tamanho e status
```
