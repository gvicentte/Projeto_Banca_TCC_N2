# Projeto Banca de TCC - Avaliação de N2
## Autores
- Daniel Carvalho Coutinho
- Gabriel Vicentte dos Santos Ferreira
## Objetivo
- Realizar o desenvolvimento de uma aplicação web utilizando: *React* com *TypeScript* para fazer o agendamento de bancas de TCC, esse trabalho propõe a prática de alguns temas como:
    - Componentização e reaproveitamento de interfaces
    - Tipagem estática com ***TypeScript*** (interfaces, tipos de união e genéricos)
    - Organização de um projeto em camadas (*components*, *models*, *pages*, *services*)
    - Consumo em API REST simulada com o ***JSON SERVER*** 
    - Construção de interfaces responsivas com ***Bootstrap 5***

## Como Executar o Projeto

### 1. Clonar ou Acessar o Repositório
```bash
cd "Projeto_Banca_TCC_N2"
```

### 2. Instalar as Dependências
```bash
npm install
```

### 3. Iniciar o Backend Simulado (JSON Server)
Em um terminal dedicado, execute:
```bash
npm run server
# ou diretamente via npx:
npx json-server --watch db.json --port 3001
```
> O servidor REST estará disponível em: `http://localhost:3001`

### 4. Iniciar a Aplicação React
Em outro terminal, execute:
```bash
npm run dev
```
> Acesse a aplicação no seu navegador pelo endereço indicado no terminal (normalmente `http://localhost:5173` ou `http://localhost:3000`).

---

## Endpoints da API Simulada

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/bancas` | Retorna a lista de todas as bancas cadastradas |
| `GET` | `/bancas/:id` | Retorna os detalhes de uma banca específica |
| `POST` | `/bancas` | Cadastra uma nova banca de TCC |
| `PUT` / `PATCH` | `/bancas/:id` | Atualiza os dados de uma banca existente |
| `DELETE` | `/bancas/:id` | Remove uma banca do sistema |

---

## Scripts Disponíveis

- `npm run dev`: Inicia o servidor de desenvolvimento React.
- `npm run server`: Inicia a API REST simulada com `json-server`.
- `npm run build`: Compila a aplicação para produção com TypeScript e Vite.
- `npm run preview`: Pré-visualiza localmente a versão gerada para produção.

---

## Critérios e Boas Práticas Adotadas
- **TypeScript First**: Ausência de uso de `any` desnecessário, aproveitando ao máximo a inferência e verificação de tipos.
- **Clean Code & Modularidade**: Funções enxutas, separação nítida de lógica de negócio e renderização de componentes.
- **Acessibilidade e Usabilidade**: Foco em contrastes adequados, botões intuitivos e feedback rápido em cada ação do usuário.
