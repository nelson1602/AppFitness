import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { remoteReceipt, saveLocalReceipt, syncReceipt } from '../infrastructure/notice-receipt';
import { NoticePopup } from './notice-popup';

jest.mock('@/features/authentication', () => ({
  useSession: () => ({ status: 'authenticated', session: { user: { id: 'account' } } }),
}));
jest.mock('@/shared/localization', () => ({
  useLocalization: () => ({ language: 'es', t: (key: string) => key }),
}));
jest.mock('../infrastructure/notice-receipt', () => ({
  localReceipt: jest.fn().mockResolvedValue(null),
  remoteReceipt: jest.fn().mockResolvedValue(null),
  saveLocalReceipt: jest.fn().mockResolvedValue(undefined),
  syncReceipt: jest.fn().mockResolvedValue(undefined),
}));

describe('NoticePopup', () => {
  it('acknowledges once locally and synchronizes to the signed-in account', async () => {
    const props = {
      id: 'first',
      notice: { tone: 'info' as const, message: { es: 'Mensaje', en: 'Message' } },
    };
    const view = await render(<NoticePopup {...props} />);
    await fireEvent.press(await screen.findByText('Leído'));
    expect(saveLocalReceipt).toHaveBeenCalledWith('account', 'first');
    expect(syncReceipt).toHaveBeenCalledWith('account', 'first');
    expect(screen.queryByText('Mensaje')).toBeNull();
    await view.unmount();
    await render(<NoticePopup {...props} />);
    await waitFor(() => expect(syncReceipt).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('Mensaje')).toBeNull();
  });

  it('does not display a receipt already read on another device', async () => {
    jest.mocked(remoteReceipt).mockResolvedValueOnce('second');
    await render(
      <NoticePopup id="second" notice={{ tone: 'info', message: { es: 'Aviso', en: 'Notice' } }} />,
    );
    await waitFor(() => expect(remoteReceipt).toHaveBeenCalledWith('account'));
    expect(screen.queryByText('Aviso')).toBeNull();
  });
});
