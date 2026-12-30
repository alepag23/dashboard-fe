import { routes } from './app.routes';

describe('app routes', () => {
  it('loads every configured lazy page', async () => {
    const loadableRoutes = [
      ...routes,
      ...(routes.find(route => route.path === 'dashboard')?.children ?? []),
    ].filter(route => route.loadComponent);

    const components = await Promise.all(
      loadableRoutes.map(route => route.loadComponent!()),
    );

    expect(components).toHaveLength(7);
    expect(components.every(Boolean)).toBe(true);
  });
});
