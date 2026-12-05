# 🎓 Veredito — Sistema de Agendamento de Banca de TCC

> **Avaliação de N2** — Disciplina de **Tecnologia de Construção de Software (6º Período)**  
> Aplicação Web em **React + TypeScript** para gerenciamento de TCCs, envio versionado de PDF, agendamento de bancas com checagem de conflitos e registro de avaliações.

---

## 👥 Integrante
- **Gabriel Vicentte dos Santos Ferreira**

---

## 🚦 Como Executar o Projeto

### 1. Instalar as dependências
```bash
npm install
```

### 2. Iniciar a API simulada (JSON Server na porta 3001)
Em um terminal:
```bash
npm run api
```

### 3. Iniciar a aplicação React (Vite)
Em outro terminal:
```bash
npm run dev
```

### 4. Verificar compilação TypeScript e build
```bash
npm run build
```

---

## 🔐 Usuários e Senhas de Teste

| Perfil | Nome | E-mail | Senha |
| :--- | :--- | :--- | :--- |
| **Aluno** | Gabriel Vicentte dos Santos Ferreira | `gabrielvicentte@univ.edu.br` | `123` |
| **Professor** | Prof. Dr. Roussian Di Ramos Alves Gaioso | `roussian@univ.edu.br` | `123` |
| **Professor** | Profa. Dra. Carmen Cecilia Centeno | `Carmen.Cecilia@univ.edu.br` | `123` |
| **Coordenador** | Profa. Ana Flavia | `ana.flavia@univ.edu.br` | `123` |

---

## ✅ Requisitos Implementados (RF01–RF18)

- [x] **RF01** — Login com validação em `/usuarios` e redirecionamento por perfil (`ALUNO`, `PROFESSOR`, `COORDENADOR`)
- [x] **RF02** — Manter salas (CRUD completo persistido no JSON Server)
- [x] **RF03** — Manter períodos letivos (CRUD completo persistido no JSON Server)
- [x] **RF04** — Manter professores (CRUD completo persistido no JSON Server)
- [x] **RF05** — Cadastrar TCC (título, resumo, palavras-chave, orientador e coorientador)
- [x] **RF06** — Enviar PDF (registro de metadados e versão em `/arquivos`)
- [x] **RF07** — Validar arquivo (somente `.pdf` até 20 MB)
- [x] **RF08** — Histórico de versões do TCC com status
- [x] **RF09** — Aprovar ou rejeitar PDF pelo orientador (muda TCC para `APTO_BANCA`)
- [x] **RF10** — Solicitar banca (membros, data/hora, modalidade e sala/link)
- [x] **RF11** — Verificar conflito de sala em horários sobrepostos
- [x] **RF12** — Agenda de bancas (lista + calendário semanal estilo Teams, filtros, confirmar, reagendar e cancelar)
- [x] **RF13** — Registrar avaliação (nota e parecer por membro)
- [x] **RF14** — Calcular resultado final (`APROVADO`, `APROVADO_COM_RESSALVAS`, `REPROVADO`)
- [x] **RF16** — Gerar ata imprimível da banca *(Bônus)*
- [x] **RF17** — Notificações do usuário *(Bônus)*
- [x] **RF18** — Painel inicial para Aluno e Professor com métricas e pontos de urgência *(Bônus)*

---

## 📁 Estrutura de Pastas

```text
Projeto_Banca_TCC_N2/
├── db.json                 # Base de dados simulada (JSON Server)
├── package.json            # Dependências e scripts (dev, api, build)
├── tsconfig.json           # TypeScript com "strict": true
├── README.md
└── src/
    ├── components/         # Componentes reutilizáveis (Button, Input, Select, Table, Modal, CalendarioBanca, etc.)
    ├── context/            # AuthContext para sessão do usuário
    ├── models/             # Interfaces e tipos do MER + regras puras
    ├── pages/              # Telas da aplicação por rota
    ├── services/           # Comunicação tipada com o JSON Server
    ├── utils/              # Formatadores e mapeamentos de status
    ├── App.tsx
    ├── main.tsx
    └── index.css
```
