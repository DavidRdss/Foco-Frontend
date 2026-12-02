# Foco — Frontend

Aplicativo mobile de organização de tarefas desenvolvido com **React Native + Expo**. O app consome a API do projeto `foco-backend` e permite cadastrar, listar, editar, concluir e excluir tarefas.

## Funcionalidades

- Listagem de tarefas salvas no banco de dados.
- Cadastro de tarefa com título, descrição opcional e prioridade.
- Edição de tarefas existentes.
- Marcar e desmarcar tarefas como concluídas.
- Exclusão com confirmação.
- Filtros: todas, pendentes e concluídas.
- Indicador de progresso e contadores.
- Atualização da lista com gesto de arrastar para baixo.

## Tecnologias

- React Native
- Expo SDK 58
- JavaScript
- API REST com `fetch`

## Pré-requisitos

- Node.js 22.13 ou superior instalado (requisito do Expo SDK 58).
- npm instalado (vem junto com o Node.js).
- Expo Go no celular ou um emulador Android/iOS.
- Backend em execução. Consulte o README do repositório `foco-backend`.

## Como executar

1. Abra o terminal nesta pasta.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie um arquivo `.env` copiando o `.env.example`.
4. Ajuste a URL da API no `.env`:

   ```env
   EXPO_PUBLIC_API_URL=http://IP_DO_COMPUTADOR:3333/api
   ```

5. Inicie o Expo:

   ```bash
   npx expo start
   ```

6. Escaneie o QR Code com o Expo Go ou pressione `a` para abrir no emulador Android.

## Qual endereço colocar no `.env`?

O celular e o computador precisam estar na mesma rede Wi-Fi quando você usar um aparelho físico.

| Ambiente | URL da API |
| --- | --- |
| Android Emulator | `http://10.0.2.2:3333/api` |
| iOS Simulator | `http://localhost:3333/api` |
| Celular físico | `http://IP_DO_COMPUTADOR:3333/api` |

No Windows, descubra o IP do computador com `ipconfig` e procure o **Endereço IPv4** da rede Wi-Fi. Exemplo: `http://192.168.0.15:3333/api`.

Se o celular não conectar, confira se o backend está ligado, se os dois aparelhos estão na mesma rede e se o Firewall do Windows permite conexões na porta `3333`.

## Estrutura principal

```text
foco-frontend/
├── App.js          # Telas, formulário e ações de CRUD
├── app.json        # Configuração do Expo
├── src/
│   └── api.js      # Comunicação HTTP com o backend
├── .env.example    # Exemplo de configuração da API
└── package.json
```

## Endpoints utilizados

| Método | Endpoint | Ação |
| --- | --- | --- |
| GET | `/api/tasks` | Listar tarefas |
| POST | `/api/tasks` | Cadastrar tarefa |
| PUT | `/api/tasks/:id` | Editar tarefa ou conclusão |
| DELETE | `/api/tasks/:id` | Excluir tarefa |

## Observação

Os dados não ficam salvos apenas no celular: o aplicativo envia as operações para a API, e o backend persiste as tarefas no MongoDB.
