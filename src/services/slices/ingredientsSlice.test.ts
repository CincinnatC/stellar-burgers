import { describe, test, expect } from '@jest/globals';
import {
  ingredientsReducer,
  fetchIngredients
} from './ingredientsSlice';
import type { TIngredient } from '@utils-types';

const mockIngredient: TIngredient = {
  _id: 'ingredient-1',
  name: 'Булочка с изюмом',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 200,
  price: 100,
  image: 'image.jpg',
  image_large: 'image-large.jpg',
  image_mobile: 'image-mobile.jpg',
};

const mockIngredients = [mockIngredient];

describe('ingredientsReducer', () => {
  test('Возвращает начальное состояние при вызове с undefined', () => {
    const state = ingredientsReducer(undefined, { type: 'Неизвестный экшен' });

    expect(state).toEqual({
      ingredients: [],
      isLoading: false,
      error: null,
    });
  });

  test('Не изменяет состояние при неизвестном action', () => {
    const initialState = {
      ingredients: mockIngredients,
      isLoading: false,
      error: null,
    };

    const state = ingredientsReducer(initialState, {
      type: 'Нету',
    });

    expect(state).toEqual(initialState);
  });

  test('Устанавливает isLoading в true при pending', () => {
    const state = ingredientsReducer(
      undefined,
      fetchIngredients.pending('kakoy-to-id')
    );

    expect(state.isLoading).toBe(true);
    expect(state.ingredients).toEqual([]);
    expect(state.error).toBeNull();
  });

  test('Сохраняет ингредиенты при fulfilled', () => {
    const state = ingredientsReducer(
      {
        ingredients: [],
        isLoading: true,
        error: null,
      },
      fetchIngredients.fulfilled(mockIngredients, 'kakoy-to-id')
    );

    expect(state.ingredients).toEqual(mockIngredients);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  test('Сохраняет ошибку при rejected', () => {
    const state = ingredientsReducer(
      {
        ingredients: [],
        isLoading: true,
        error: null,
      },
      fetchIngredients.rejected(
        new Error('Ошибка загрузки ингредиентов'),
        'kakoy-to-id'
      )
    );

    expect(state.isLoading).toBe(false);
    expect(state.error?.message).toBe('Ошибка загрузки ингредиентов');
    expect(state.ingredients).toEqual([]);
  });
});