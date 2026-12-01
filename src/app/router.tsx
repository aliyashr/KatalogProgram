import { createBrowserRouter } from 'react-router-dom';
import { routes } from './routes';
import { ROUTER_FUTURE_FLAGS } from './routerFlags';

export const router = createBrowserRouter(routes, { future: ROUTER_FUTURE_FLAGS });
