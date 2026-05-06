import { Router, RequestHandler } from 'express';

export interface RouteConfig {
  method: 'get' | 'post' | 'put' | 'delete' | 'patch';
  path: string;
  middlewares?: RequestHandler[];
  handler: RequestHandler;
}

export const configureRoutes = (routes: RouteConfig[]): Router => {
  const router = Router();

  routes.forEach(({ method, path, middlewares = [], handler }) => {
    router[method](path, ...middlewares, handler);
  });

  return router;
};
