import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { es } from '../i18n/es';
import { mockFetch } from '../test/fetchMock';
import { AuditScreen } from './AuditScreen';

it('filters by email and username, keeps the selected page size and describes changes', async () => {
  const user = userEvent.setup();
  const empty = { items: [], total: 0, page: 1, pageSize: 10 };
  mockFetch({
    'GET audit?page=1&pageSize=10': { body: empty },
    'GET audit?page=1&pageSize=1000': { body: { ...empty, pageSize: 1000 } },
    'GET audit?staffEmail=staff%40example.test&username=atleta&action=user.suspend&page=1&pageSize=1000':
      {
        body: {
          items: [
            {
              id: 'example',
              action: 'user.suspend',
              staffEmail: 'staff@example.test',
              targetType: 'user',
              targetId: 'user-example',
              createdAt: '2026-12-02T12:00:00Z',
              before: { status: 'ACTIVE' },
              after: { status: 'SUSPENDED' },
            },
          ],
          total: 1,
          page: 1,
          pageSize: 1000,
        },
      },
  });

  render(<AuditScreen />);
  await user.selectOptions(screen.getByLabelText(es.audit.pageSize), '1000');
  await user.type(screen.getByLabelText(es.audit.staff), 'staff@example.test');
  await user.type(screen.getByLabelText(es.audit.username), 'atleta');
  await user.selectOptions(
    screen.getByLabelText(es.audit.action),
    'user.suspend',
  );
  await user.click(screen.getByRole('button', { name: es.audit.apply }));
  expect(await screen.findByText('user.suspend')).toBeVisible();
  await user.click(screen.getByRole('button', { name: es.audit.show }));
  expect(
    screen.getByText(/Estado: antes ACTIVE, ahora SUSPENDED/),
  ).toBeVisible();
  expect(screen.getByText(es.audit.technical)).toBeVisible();
});
