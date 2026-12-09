# 🎟️ Passa Ingressos

> Plataforma web completa de venda de ingressos online, com site público, área do cliente, painel do organizador e **painel administrativo** — tudo em **um único arquivo HTML**, sem dependências de build.

![status](https://img.shields.io/badge/status-demo-blueviolet)
![license](https://img.shields.io/badge/license-MIT-green)
![html](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![css](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![js](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

---

## 📖 Sobre o projeto

**Passa Ingressos** é uma aplicação *front-end* de demonstração inspirada em plataformas como Sympla. Permite navegar por eventos, escolher ingressos, finalizar pagamentos simulados (Pix, cartão ou boleto), receber ingressos digitais com QR Code, além de oferecer:

- **Área do cliente** — histórico de pedidos, ingressos digitais, cancelamento.
- **Painel do organizador** — criação de eventos, acompanhamento de vendas, check-in de ingressos.
- **Painel administrativo** — gestão de eventos, pedidos, usuários e configurações globais da plataforma.

O projeto roda 100 % no navegador, persiste dados em `localStorage` e foi pensado para servir como base de estudo, protótipo ou *boilerplate* para uma futura API.

> ⚠️ **Aviso:** nenhum pagamento real é processado. Todos os dados (senhas, CPFs, cartões) são fictícios e não devem ser usados em produção.

---

## ✨ Funcionalidades

### 🌐 Site público
- Listagem de eventos com busca em tempo real, filtros por categoria, cidade e ordenação.
- Página de detalhe com descrição, local e seleção interativa de ingressos (respeita estoque e limite por pedido).
- Evento em destaque na página inicial.
- Banners de aviso e modo manutenção controlados pelo admin.
- Tema claro/escuro com preferência salva.

### 🛒 Checkout
- Formulário com validação de nome, e-mail e CPF.
- Pix (com QR Code gerado e cópia de código), cartão de crédito e boleto simulados.
- Taxa de serviço configurável, cupom de desconto `PASSA10` (10 %).
- Formas de pagamento ativáveis/desativáveis pelo administrador.

### 🎫 Ingressos digitais
- QR Code único por ingresso.
- Impressão nativa (`window.print()`).
- Simulação de pagamento de boleto.
- Cancelamento de pedido (invalidando ingressos).

### 🧑‍💼 Painel do organizador
- Criação de eventos (enviados como **pendentes** para aprovação do admin).
- Lista de eventos com barra de vendas.
- Check-in de ingressos por código.
- Receita líquida, pedidos e ingressos vendidos.

### 🛠️ Painel administrativo (`#/admin`)
- **Visão geral:** métricas (eventos, ingressos vendidos, receita, taxa arrecadada, usuários), gráfico de vendas dos últimos 6 meses, ranking de eventos, últimos pedidos e log de atividades.
- **Eventos:** CRUD completo com pré-visualização em tempo real, emoji, gradiente de capa, múltiplos lotes de ingressos, publicação/despublicação e destaque.
- **Pedidos:** lista com filtros por status, busca por comprador/evento e ações para marcar como pago ou cancelar.
- **Usuários:** gestão de papéis (admin, organizador, cliente), ativação/desativação e proteção contra remover o último administrador.
- **Configurações:** nome da plataforma, taxa de serviço, limite por pedido, formas de pagamento, aviso no topo, evento em destaque, modo manutenção, backup em JSON e reset de dados.

---

## 🖥️ Tecnologias

- **HTML5** semântico
- **CSS3** puro com variáveis (design tokens), responsividade e suporte a `prefers-color-scheme`
- **JavaScript** (ES2020+) *vanilla*, sem frameworks
- **LocalStorage** para persistência
- **Google Fonts** — [Inter](https://fonts.google.com/specimen/Inter)
- **SPA** com roteamento via `window.location.hash`

Zero dependências de build. Zero npm. Zero *bundler*.

---

## 🚀 Como executar

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/passa-ingressos.git
   cd passa-ingressos
   ```

2. Abra o arquivo `index.html` no navegador:
   - **Duplo clique** no arquivo, ou
   - Sirva localmente (recomendado):
     ```bash
     # Python 3
     python -m http.server 8000

     # Node.js (npx)
     npx serve .
     ```
   - Acesse `http://localhost:8000`.

---

## 👥 Contas de demonstração

| Papel         | E-mail                  | Senha       |
| ------------- | ----------------------- | ----------- |
| Administrador | `demo@passa.com`        | `demo123`   |
| Organizador   | `rafa@org.com`          | `org12345`  |
| Cliente       | `ana@cliente.com`       | `cliente123`|

> Novos cadastros pelo site entram como **cliente**. O papel pode ser alterado no painel admin em **Usuários**.

---

## 🗺️ Rotas

| Rota                      | Descrição                                    |
| ------------------------- | -------------------------------------------- |
| `#/eventos`               | Página inicial com listagem de eventos       |
| `#/evento/:id`            | Detalhe de um evento                         |
| `#/checkout`              | Finalização da compra                        |
| `#/pedido/:id`            | Pedido com ingressos e QR Codes              |
| `#/ingressos`             | "Meus ingressos"                             |
| `#/organizador`           | Painel do organizador                        |
| `#/entrar`                | Login e cadastro                             |
| `#/admin`                 | Painel administrativo — visão geral          |
| `#/admin/eventos`         | Gestão de eventos                            |
| `#/admin/evento/:id`      | Editor de evento (use `novo` para criar)     |
| `#/admin/pedidos`         | Gestão de pedidos                            |
| `#/admin/usuarios`        | Gestão de usuários                           |
| `#/admin/config`          | Configurações da plataforma                  |

---

## 🧱 Estrutura do projeto

```
passa-ingressos/
├── index.html          # Aplicação completa (HTML + CSS + JS)
└── README.md
```

Toda a aplicação está contida em **um único arquivo** para facilitar o compartilhamento e o estudo. Para projetos maiores, recomendamos separar em módulos (ver *Roadmap*).

### Modelo de dados (LocalStorage)

```
passa.ingressos.v3
├── users[]      → { id, name, email, pass, role, active, createdAt }
├── session      → id do usuário logado
├── events[]     → { id, title, cat, city, venue, date, desc,
│                    emoji, grad, orgId, status, createdAt,
│                    tiers: [{ id, name, price, qty }] }
├── orders[]     → { id, eventId, userId, buyer,
│                    items: [{ tierId, name, price, qty }],
│                    tickets: [{ code, tierId, name, used, usedAt }],
│                    subtotal, discount, fee, total,
│                    method, status, createdAt }
├── cart         → { eventId, qty: { tierId: number } }
├── settings     → { platformName, feePct, maxPerOrder,
│                    maintenance, maintenanceMsg, announcement,
│                    paymentMethods, featuredEventId }
└── logs[]       → { id, at, userId, action, detail }
```

---

## 🎨 Design

- Paleta principal em **índigo/violeta** (`#4338ca`, `#6d28d9`).
- Suporte nativo a **tema escuro**.
- Tipografia **Inter**.
- Layout responsivo (mobile-first em telas grandes e médias).
- Estilo *card-based* com sombras suaves.
- QR Code gerado proceduralmente em SVG (determinístico por semente).

---

## 📌 Roadmap

- [ ] Backend real (Node/Express ou FastAPI) + banco de dados
- [ ] Autenticação com JWT e senhas hasheadas (bcrypt/argon2)
- [ ] Integração real com gateway de pagamento (Pix, cartão)
- [ ] Envio de ingressos por e-mail
- [ ] Leitor de QR Code via câmera para check-in
- [ ] Relatórios exportáveis (CSV/PDF)
- [ ] Divisão do front em módulos ES
- [ ] Testes automatizados (Vitest + Playwright)
- [ ] PWA com suporte offline

---

## 🤝 Contribuindo

1. Faça um **fork** do projeto.
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`.
3. Faça *commit* das mudanças: `git commit -m "feat: adiciona nova funcionalidade"`.
4. Faça *push*: `git push origin feature/nova-funcionalidade`.
5. Abra um **Pull Request**.

Sugestões de *commit* seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/).

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte `LICENSE` para mais informações.

---

## 👤 Autor

Feito com 💜 como demonstração de plataforma de ingressos.

Se este projeto te ajudou de alguma forma, deixe uma ⭐ no repositório — isso ajuda bastante!

---

<p align="center">
  <b>Passa Ingressos</b><br>
  <i>Viva experiências inesquecíveis.</i>
</p>
