import { describe, test, expect } from '@jest/globals';
import {
  constructorReducer,
  setBun,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor,
} from './constructorSlice';
import type { TConstructorIngredient } from '@utils-types';

const mockBun: TConstructorIngredient = {
  _id: 'bun-1',
  id: 'constructor-bun-1',
  name: 'Булочка с изюмом',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 200,
  price: 100,
  image: 'bun.jpg',
  image_large: 'bun-large.jpg',
  image_mobile: 'bun-mobile.jpg',
};

const mockIngredient: TConstructorIngredient = {
  _id: 'ingredient-1',
  id: 'constructor-ingredient-1',
  name: 'Вегитарианская котлета',
  type: 'main',
  proteins: 20,
  fat: 15,
  carbohydrates: 5,
  calories: 250,
  price: 150,
  image: 'ingredient.jpg',
  image_large: 'ingredient-large.jpg',
  image_mobile: 'ingredient-mobile.jpg',
};
const mockIngredient2: TConstructorIngredient = {
  ...mockIngredient,
  _id: 'ingredient-2',
  id: 'constructor-ingredient-2',
  name: 'Котлета мясоедов',
};

describe('constructorReducer', () => {
  test('Устанавливает булочку в конструктор', () => {
    const state = constructorReducer(
      undefined,
      setBun(mockBun)
    );

    expect(state.bun).toEqual(mockBun);
    expect(state.ingredients).toEqual([]);
  });

  test('Добавляет ингредиент в конструктор', () => {
    const state = constructorReducer(
      undefined,
      addIngredient(mockIngredient)
    );

    expect(state.ingredients).toEqual([mockIngredient]);
    expect(state.bun).toBeNull();
  });

  test('Удаляет ингредиент из конструктора', () => {
    const initialState = {
      bun: mockBun,
      ingredients: [mockIngredient],
    };
    const state = constructorReducer(
      initialState,
      removeIngredient(mockIngredient.id)
    );

    expect(state.ingredients).toEqual([]);
    expect(state.bun).toEqual(mockBun);
  });

  test('Перемещает ингредиент на другую позицию', () => {
    const initialState = {
      bun: null,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      moveIngredient({ from: 0, to: 1 })
    );

    expect(state.ingredients).toEqual([
      mockIngredient2,
      mockIngredient,
    ]);
  });
  test('Очищает конструктор', () => {
    const initialState = {
      bun: mockBun,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      clearConstructor()
    );

    expect(state).toEqual({
      bun: null,
      ingredients: [],
    });
  });

  test('Возвращает начальное состояние при вызове с undefined', () => {
    const state = constructorReducer(undefined, { type: 'kakoy-to' });

    expect(state).toEqual({
      bun: null,
      ingredients: [],
    });
  });

  test('Не изменяет состояние при неизвестном action', () => {
    const initialState = {
      bun: mockBun,
      ingredients: [mockIngredient],
    };
    const state = constructorReducer(initialState, { type: 'kakoy-to' });

    expect(state).toEqual(initialState);
  });

  test('Не перемещает ингредиент на ту же позицию', () => {
    const initialState = {
      bun: null,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      moveIngredient({ from: 0, to: 0 })
    );

    expect(state.ingredients).toEqual(initialState.ingredients);
  });

  test('Не перемещает ингредиент на отрицательный индекс', () => {
    const initialState = {
      bun: null,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      moveIngredient({ from: 0, to: -1 })
    );

    expect(state.ingredients).toEqual(initialState.ingredients);
  });

  test('Не перемещает ингредиент за пределы массива', () => {
    const initialState = {
      bun: null,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      moveIngredient({ from: 0, to: 2 })
    );

    expect(state.ingredients).toEqual(initialState.ingredients);
  });

  test('Не перемещает ингредиент с несуществующей позиции', () => {
    const initialState = {
      bun: null,
      ingredients: [mockIngredient, mockIngredient2],
    };
    const state = constructorReducer(
      initialState,
      moveIngredient({ from: 5, to: 0 })
    );

    expect(state.ingredients).toEqual(initialState.ingredients);
  });
});