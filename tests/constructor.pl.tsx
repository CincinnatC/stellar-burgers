import { test, expect } from '@playwright/test';

const mockUser = {
  success: true,
  user: {
    email: 'test@test.ru',
    name: 'Test User',
  },
};

const mockOrder = {
  success: true,
  name: 'Тестовый бургер',
  order: {
    _id: 'test-id',
    status: 'done',
    name: 'Тестовый бургер',
    createdAt: '2026-12-2:42',
    updatedAt: '2026-12-2:43',
    number: 12345,
    ingredients: [],
  },
};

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

    await expect(
      page.getByText('Флюоресцентная булка R2-D3 (верх)')
    ).toBeVisible();

    await expect(
      page.getByText('Флюоресцентная булка R2-D3 (низ)')
    ).toBeVisible();
  });

  test('Добавление начинки в конструктор', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.getByRole('button', { name: 'Добавить' }).click();

    await expect(
      page.locator('.constructor-element__text').filter({
        hasText: /^Биокотлета из марсианской Магнолии$/,
      })
    ).toBeVisible();
  });

  test('Открытие модального окна ингредиента', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Биокотлета из марсианской Магнолии' })
    ).toBeVisible();
  });

  test('Закрытие модального окна по кнопке', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Закрыть' }).click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).not.toBeVisible();
  });
  test('Закрытие модального окна по оверлею', async ({ page }) => {
    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.locator('a').click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await page.locator('[class*="overlay"]').click({
      position: { x: 5, y: 5 },
    });

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).not.toBeVisible();
  });
});

test.describe('Создание заказа работает корректно', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients'
    });

    await page.route('**/api/auth/user', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser)
      });
    });

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
      document.cookie = 'accessToken=test-access-token; path=/';
    });

    await page.goto('/');
  });

  test('Авторизованный пользователь может оформить заказ', async ({ page }) => {
    await page.route('**/api/orders', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockOrder),
      });
    });

    const bun = page
      .locator('li')
      .filter({ hasText: 'Флюоресцентная булка R2-D3' });

    await bun.getByRole('button', { name: 'Добавить' }).click();

    const ingredient = page
      .locator('li')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' });

    await ingredient.getByRole('button', { name: 'Добавить' }).click();

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page.getByText('12345')).toBeVisible();

    await expect(
      page.getByText('Выберите булки')
    ).toHaveCount(2);

    await page.getByRole('button', { name: 'Закрыть' }).click();

    await expect(page.getByText('12345')).not.toBeVisible();
  });
});