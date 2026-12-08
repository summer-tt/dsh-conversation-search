/** Host entry for dsh-conversation-search. */
import { createConversationSearch } from './lib/host/host-api.js';
import { registerRoutes } from './lib/host/routes.js';
import { createSearchWorker } from './lib/host/worker-client.js';

export const inject = ['webServer'];

export function apply(ctx) {
  ctx.effect(() => {
    const logger = ctx.logger ?? null;
    const worker = createSearchWorker({ logger });
    const unregister = registerRoutes(ctx, worker, { logger });
    try {
      ctx.provide('conversationSearch', createConversationSearch(worker));
    } catch (error) {
      unregister();
      throw error;
    }
    worker.start();
    return () => {
      unregister();
      return worker.stop();
    };
  }, 'conversation-search: search worker and routes');
}
