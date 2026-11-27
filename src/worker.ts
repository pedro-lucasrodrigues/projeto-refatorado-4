import 'reflect-metadata';
import 'dotenv/config';

import { container } from './container/container';
import { IOrderQueue } from './queues/IOrderQueue';
import { TYPES } from './container/types';
import { NotificationService } from './services/NotificationService';

async function main() {

  const queue = container.get<IOrderQueue>(
    TYPES.OrderQueue
  );

  const notifications = container.get(
    NotificationService
  );

  console.log(
    'Worker iniciado. Aguardando pedidos na fila...'
  );

  while (true) {
    try {

      const order = await queue.consume();

      console.log(
        `Processando e-mail do pedido #${order.id}...`
      );

      const preview = await notifications.orderConfirmed(order);

      console.log(
        `E-mail do pedido #${order.id} enviado: ${
          preview ?? 'envio concluído'
        }`
      );

    } catch (error) {

      console.error(
        'Erro ao processar pedido da fila:',
        error
      );

      await new Promise(resolve =>
        setTimeout(resolve, 3000)
      );
    }
  }
}

main().catch(error => {
  console.error('Falha ao iniciar worker:', error);
  process.exit(1);
});
