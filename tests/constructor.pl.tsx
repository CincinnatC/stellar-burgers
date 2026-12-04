import { test, expect } from '@playwright/test';

test.describe('Добавление ингредиентов в конструктор работает корректно', function () {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
    });

    await page.goto('/');
  });

  test('Добавление bun в конструктор', async ({ page }) => {
    const bun = page
      .locator('li')
      .filter({ hasText: 'Флюоресцентная булка R2-D3' });

    await bun.getByRole('button', { name: 'Добавить' }).click();
    
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      constructor.getByText('Флюоресцентная булка R2-D3 (верх)')
    ).toBeVisible();

    await expect(
      constructor.getByText('Флюоресцентная булка R2-D3 (низ)')
    ).toBeVisible();
  });

  test('Добавление начинки в конструктор', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.getByRole('button', { name: 'Добавить' }).click();
    
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      constructor.locator('.constructor-element__text').filter({
        hasText: /^Биокотлета из марсианской Магнолии$/,
      })
    ).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента работает корректно', function () {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
    });

    await page.goto('/');
  });

  test('Открытие модального окна ингредиента', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    const modal = page.locator('#modals');

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await expect(
      modal.getByRole('heading', { name: 'Биокотлета из марсианской Магнолии' })
    ).toBeVisible();
  });

  test('Закрытие модального окна по кнопке', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    const modal = page.locator('#modals');

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).toBeEmpty();
  });
    
  test('Закрытие модального окна по оверлею', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    const modal = page.locator('#modals');

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await page.getByTestId('modal-overlay').click({
      position: { x: 5, y: 5 },
    });

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).not.toBeVisible();
  });
});


test.describe('Создание заказа работает корректно', () => {
  test.beforeEach(async ({ page }) => {

    await page.routeFromHAR('./tests/hars/orders.har', {
      url: '**/api/orders',
    });

    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients'
    });

    await page.routeFromHAR('./tests/hars/user.har', {
      url: '**/api/auth/user',
    });

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
      document.cookie = 'accessToken=test-access-token; path=/';
    });

    await page.goto('/');
  });

  test('Авторизованный пользователь может оформить заказ', async ({ page }) => {
    const bun = page
      .locator('li')
      .filter({ hasText: 'Флюоресцентная булка R2-D3' });

    await bun.getByRole('button', { name: 'Добавить' }).click();

    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.getByRole('button', { name: 'Добавить' }).click();

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('1392')).toBeVisible();

    const constructor = page.getByTestId('burger-constructor');

    await expect(
      constructor.getByText('Выберите булки')
    ).toHaveCount(2);

    await expect(
      constructor.getByText('Биокотлета из марсианской Магнолии')
    ).toHaveCount(0);

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).toBeEmpty();
  });
});