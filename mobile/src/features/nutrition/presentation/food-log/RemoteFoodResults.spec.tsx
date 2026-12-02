import { fireEvent, render, screen } from '@testing-library/react-native';

import type { FoodSearchResult } from '../../infrastructure/food-search-api';
import { RemoteFoodResults } from './RemoteFoodResults';

let mockLanguage: 'en' | 'es' = 'es';

jest.mock('@/shared/localization', () => {
  const { en } = jest.requireActual('@/shared/localization/resources/en') as {
    en: Record<string, string>;
  };
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  return {
    ...jest.requireActual('@/shared/localization'),
    useLocalization: () => ({
      language: mockLanguage,
      t: (key: string) => (mockLanguage === 'es' ? es[key] : en[key]) ?? key,
    }),
  };
});

const result = (
  source: FoodSearchResult['source'],
  sourceId: string,
  name: string,
  brand: string | null = null,
): FoodSearchResult => ({
  source,
  sourceId,
  foodId: null,
  name,
  brand,
  servingAmount: 100,
  servingUnit: 'g',
  gramsPerServing: 100,
  caloriesPerServing: 120,
  proteinPerServing: 1,
  carbsPerServing: 30,
  fatPerServing: 0,
  fiberPerServing: null,
});

// The owner's screenshot: searching "maduro" listed USDA English names first.
const MADURO = [
  result('fdc', '1001', 'MADUROS SWEET PLANTAIN CHIPS, MADUROS', 'GOYA'),
  result('fdc', '1002', 'Plantain, raw'),
  result('off', '7501', 'Plátano maduro frito'),
];

const listedIds = () =>
  screen
    .getAllByTestId(/^food-remote-(fdc|off|catalog|custom)-/)
    .map((node) => node.props.testID as string);

beforeEach(() => {
  mockLanguage = 'es';
});

describe('server results (BUG-059)', () => {
  it('lists Open Food Facts before USDA and hides branded USDA behind "Ver más"', async () => {
    await render(
      <RemoteFoodResults
        disabled={false}
        onChoose={jest.fn()}
        query="maduro"
        results={MADURO}
        status="ok"
      />,
    );
    expect(listedIds()).toEqual(['food-remote-off-7501', 'food-remote-fdc-1002']);
    expect(screen.getByText('Plátano crudo')).toBeTruthy();
    expect(screen.queryByText(/Plantain, raw/)).toBeNull();

    await fireEvent.press(screen.getByTestId('food-remote-more'));
    expect(listedIds()).toEqual([
      'food-remote-off-7501',
      'food-remote-fdc-1002',
      'food-remote-fdc-1001',
    ]);
    expect(screen.getByText('Chips de plátano maduro')).toBeTruthy();
    expect(screen.queryByTestId('food-remote-more')).toBeNull();
  });

  it('labels the "Ver más" with the number of hidden products', async () => {
    await render(
      <RemoteFoodResults
        disabled={false}
        onChoose={jest.fn()}
        query="maduro"
        results={MADURO}
        status="ok"
      />,
    );
    expect(screen.getByTestId('food-remote-more')).toHaveTextContent('Ver más productos (1)');
  });

  it('in English keeps the USDA names and says "See more products"', async () => {
    mockLanguage = 'en';
    await render(
      <RemoteFoodResults
        disabled={false}
        onChoose={jest.fn()}
        query="maduro"
        results={MADURO}
        status="ok"
      />,
    );
    expect(screen.getByText('Plantain, raw')).toBeTruthy();
    expect(screen.getByTestId('food-remote-more')).toHaveTextContent('See more products (1)');
  });

  it('starts closed again for a new search', async () => {
    await render(
      <RemoteFoodResults
        disabled={false}
        onChoose={jest.fn()}
        query="maduro"
        results={MADURO}
        status="ok"
      />,
    );
    await fireEvent.press(screen.getByTestId('food-remote-more'));
    await screen.rerender(
      <RemoteFoodResults
        disabled={false}
        onChoose={jest.fn()}
        query="maduros"
        results={MADURO}
        status="ok"
      />,
    );
    expect(screen.getByTestId('food-remote-more')).toBeTruthy();
  });
});
