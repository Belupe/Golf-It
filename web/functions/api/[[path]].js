// Pages Function: reenvía /api/* a los Durable Objects del worker hoyo2000-mp
import worker from './_router.js';
export const onRequest = (ctx) => worker.fetch(ctx.request, ctx.env);
