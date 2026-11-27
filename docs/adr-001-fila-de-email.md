
# ADR-001 — Fila de e-mail com Redis

## Contexto

Antes desta alteração, a API enviava o e-mail durante o processamento do pedido.

Assim, a resposta do POST /orders dependia da disponibilidade e do tempo de resposta do serviço de e-mail.

Uma falha no envio também podia fazer a requisição parecer malsucedida, mesmo depois de o pedido ter sido gravado.

## Decisão

Adotar uma lista do Redis como fila de notificações.

A API conhece somente a interface IOrderQueue e publica o pedido por meio de publish(order).

A implementação RedisOrderQueue serializa o pedido e usa LPUSH na lista orders:email.

Um processo separado (worker) usa BRPOP para retirar o próximo pedido e chama NotificationService para enviar o e-mail.

LPUSH combinado com BRPOP mantém a ordem FIFO (primeiro a entrar, primeiro a sair).

Foi escolhida uma lista em vez de Pub/Sub porque a lista mantém as mensagens enquanto não há trabalhador conectado.

No Pub/Sub, mensagens publicadas sem assinantes ativos são perdidas.

## Consequências

- O POST /orders não espera o envio do e-mail.
- A API e o worker podem ser executados em containers separados.
- Se o worker estiver parado, as mensagens permanecem na fila.
- Mais de um worker pode consumir a mesma fila.
- O Redis passa a ser uma dependência operacional.
- A implementação atual não possui confirmação e recuperação automática de mensagens caso o worker falhe depois de retirar um pedido.

