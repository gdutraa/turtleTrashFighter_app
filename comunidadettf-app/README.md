# Comunidade TTF — App Ionic

App Ionic + Angular (standalone components) que consome a API Spring Boot do
projeto `comunidadettf`. Contém:

- **Login** (`/login`) — `POST /auth/login`
- **Cadastro** (`/register`) — `POST /auth/register`
- **Visualização dos saves** (`/saves`) — `GET /saves` (lista) e `GET /saves/:slotIndex` (detalhe)
- Exclusão de save (swipe-to-delete na lista) — `DELETE /saves/:slotIndex`
- Logout, guarda de rotas e token JWT anexado automaticamente em toda chamada
  autenticada (header `Authorization: Bearer <token>`, igual ao que o
  `JwtAuthenticationFilter` do backend espera).

## Estrutura

```
src/app/
├── app.routes.ts              # rotas standalone (login, register, saves, saves/:slotIndex)
├── guards/auth.guard.ts       # authGuard (rotas privadas) e guestGuard (login/cadastro)
├── interceptors/auth.interceptor.ts  # injeta o Bearer token e trata 401
├── models/                    # interfaces espelhando os DTOs Java (AuthResponse, GameSaveResponse...)
├── services/
│   ├── auth.service.ts        # login/register/logout + signal do usuário atual
│   ├── token-storage.service.ts  # persiste o token com @capacitor/preferences
│   └── game-save.service.ts   # GET/DELETE em /saves
└── pages/
    ├── login/
    ├── register/
    ├── saves/                 # lista de saves
    └── save-detail/           # detalhe de um slot
```

## Pré-requisitos

- Node.js 18+ e npm
- Ionic CLI: `npm install -g @ionic/cli`
- Backend `comunidadettf` rodando (Spring Boot, porta padrão 8080)

## Configuração da URL da API

Edite `src/environments/environment.ts` (dev) e `environment.prod.ts` (prod):

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080', // ajuste conforme necessário
};
```

- **Navegador (`ionic serve`)**: `http://localhost:8080` funciona normalmente.
- **Emulador Android**: use `http://10.0.2.2:8080` (o emulador não enxerga
  `localhost` da máquina host).
- **Dispositivo físico / iOS simulator**: use o IP da máquina rodando o
  backend na mesma rede, ex. `http://192.168.0.10:8080`.
- Lembre-se que o `SecurityConfig` do backend já libera CORS para qualquer
  origem (`allowedOriginPatterns: "*"`), então não é necessário mexer no
  Spring para isso.

## Instalação e execução

```bash
npm install
ionic serve
```

Isso abre o app no navegador em `http://localhost:8100`, já consumindo a API.

## Rodando em Android/iOS (opcional, via Capacitor)

```bash
ionic build
npx cap add android   # ou: npx cap add ios
npx cap sync
npx cap open android  # ou: npx cap open ios
```

## Fluxo de autenticação

1. Usuário faz login ou cadastro → backend retorna `{ accessToken, login, nome }`.
2. O token é salvo com `@capacitor/preferences` (funciona tanto na web quanto
   em dispositivo nativo).
3. O `authInterceptor` lê o token salvo e injeta `Authorization: Bearer <token>`
   em toda requisição que não seja para `/auth/**`.
4. Se a API responder `401`, o app limpa a sessão e redireciona para `/login`
   automaticamente.
5. `authGuard` protege `/saves` e `/saves/:slotIndex`; `guestGuard` impede
   acessar `/login` ou `/register` já autenticado.

## Observações sobre o backend

- Os endpoints de save (`/saves`) e settings (`/settings`) exigem
  autenticação (qualquer rota fora de `/`, `/health`, `/auth/**` e
  `/api/v1/usuarios/**` passa por `anyRequest().authenticated()` no
  `SecurityConfig`).
- O app já está pronto para expandir facilmente com uma tela de
  configurações do jogo (`GameSettingsController`), caso queira — o service
  seguiria o mesmo padrão de `GameSaveService`.
