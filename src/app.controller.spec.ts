import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns API health information', () => {
    expect(new AppController().health()).toEqual({
      name: 'Food Delivery API',
      status: 'ok',
      version: '1.0.0',
    });
  });
});
