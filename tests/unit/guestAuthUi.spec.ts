import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  guestTabFeatureLabel,
  isGuestProtectedTabPath,
  promptGuestSignIn,
} from '@/common/services/guestAuthUi';

const create = vi.fn();
const present = vi.fn();

vi.mock('@ionic/vue', () => ({
  alertController: {
    create: (...args: unknown[]) => create(...args),
  },
}));

describe('guestAuthUi', () => {
  beforeEach(() => {
    create.mockReset();
    present.mockReset();
    create.mockResolvedValue({ present });
  });

  it('identifies protected tab paths', () => {
    expect(isGuestProtectedTabPath('/tabs/buying')).toBe(true);
    expect(isGuestProtectedTabPath('/tabs/buying/')).toBe(true);
    expect(isGuestProtectedTabPath('/tabs/home')).toBe(false);
    expect(isGuestProtectedTabPath('/tabs/savedlistings')).toBe(false);
  });

  it('maps tab paths to feature labels', () => {
    expect(guestTabFeatureLabel('/tabs/inbox')).toBe('Inbox');
    expect(guestTabFeatureLabel('/tabs/sell')).toBe('Sell');
  });

  it('passes redirect query when signing in from a protected tab', async () => {
    const navigate = vi.fn();
    await promptGuestSignIn({ navigate } as never, 'Buying', '/tabs/buying');

    expect(create).toHaveBeenCalledOnce();
    const config = create.mock.calls[0][0] as {
      buttons: Array<{ text: string; handler?: () => void }>;
    };
    const signIn = config.buttons.find((button) => button.text === 'Sign in');
    signIn?.handler?.();

    expect(navigate).toHaveBeenCalledWith(
      '/login?redirect=%2Ftabs%2Fbuying',
      'forward',
      'push',
    );
  });
});
