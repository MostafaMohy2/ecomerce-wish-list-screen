import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../../../../lib/features/order/slice/CartSlice';
import ProfileTab from '../../../../../lib/features/commerce/screens/tabs/ProfileTab';
import {
  getAddresses,
  updateMe,
  verifyToken,
} from '../../../../../lib/features/commerce/api/profileApi';
import {
  getItem,
  removeItem,
  saveObject,
} from '../../../../../lib/core/local/LocalStorage';
import { resetToLogin } from '../../../../../lib/core/navigation/navigationRef';

jest.mock('../../../../../lib/features/commerce/api/profileApi', () => ({
  verifyToken: jest.fn(),
  getAddresses: jest.fn(),
  updateMe: jest.fn(),
  changeMyPassword: jest.fn(),
}));

jest.mock('../../../../../lib/core/local/LocalStorage', () => ({
  getItem: jest.fn(),
  saveItem: jest.fn(async () => undefined),
  saveObject: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('../../../../../lib/core/navigation/navigationRef', () => ({
  resetToLogin: jest.fn(),
}));

const mockedVerifyToken = verifyToken as jest.Mock;
const mockedGetAddresses = getAddresses as jest.Mock;
const mockedUpdateMe = updateMe as jest.Mock;
const mockedGetItem = getItem as jest.Mock;
const mockedRemoveItem = removeItem as jest.Mock;
const mockedSaveObject = saveObject as jest.Mock;
const mockedResetToLogin = resetToLogin as jest.Mock;

function renderProfileTab() {
  const store = configureStore({
    reducer: { cart: cartReducer },
  });
  let tree: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    tree = ReactTestRenderer.create(
      <Provider store={store}>
        <ProfileTab />
      </Provider>,
    );
  });
  return { tree: tree!, store };
}

async function flushPromises() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('ProfileTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetItem.mockResolvedValue(
      JSON.stringify({
        name: 'Mohamed Ali',
        email: 'mohamed@route.com',
        phone: '01012345678',
      }),
    );
  });

  it('loads and displays greeting, masked password, and primary address', async () => {
    mockedVerifyToken.mockResolvedValueOnce({
      message: 'verified',
      decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
    });
    mockedGetAddresses.mockResolvedValueOnce({
      data: [
        {
          _id: 'a1',
          name: 'Home',
          details: '15 Maadi St',
          phone: '01012345678',
          city: 'Cairo',
        },
      ],
    });

    const { tree } = renderProfileTab();
    expect(tree.root.findByProps({ testID: 'account.shimmer' })).toBeTruthy();

    await flushPromises();

    expect(
      tree.root.findByProps({ testID: 'account.input.fullName' }).props.value,
    ).toBe('Mohamed Ali');
    expect(
      tree.root.findByProps({ testID: 'account.input.email' }).props.value,
    ).toBe('mohamed@route.com');
    expect(
      tree.root.findByProps({ testID: 'account.input.password' }).props.value,
    ).toBe('••••••••••••');
    expect(
      tree.root.findByProps({ testID: 'account.input.address' }).props.value,
    ).toBe('15 Maadi St, Cairo');
  });

  it('unlocks field on pencil tap, shows Save button when dirty, and saves profile', async () => {
    mockedVerifyToken.mockResolvedValueOnce({
      message: 'verified',
      decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
    });
    mockedGetAddresses.mockRejectedValueOnce(new Error('Addresses failed'));
    mockedUpdateMe.mockResolvedValueOnce({
      message: 'success',
      user: {
        name: 'Mohamed Updated',
        email: 'mohamed@route.com',
        phone: '01012345678',
      },
    });

    const { tree } = renderProfileTab();
    await flushPromises();

    // Address failure falls back gracefully without blocking profile
    expect(
      tree.root.findByProps({ testID: 'account.input.address' }).props.value,
    ).toBe('');

    act(() => {
      tree.root
        .findByProps({ testID: 'account.edit.fullName' })
        .props.onPress();
    });

    const nameInput = tree.root.findByProps({
      testID: 'account.input.fullName',
    });
    expect(nameInput.props.editable).toBe(true);

    act(() => {
      nameInput.props.onChangeText('Mohamed Updated');
    });

    const saveBtn = tree.root.findByProps({ testID: 'account.button.save' });
    await act(async () => {
      await saveBtn.props.onPress();
    });

    expect(mockedUpdateMe).toHaveBeenCalledWith({
      name: 'Mohamed Updated',
      email: 'mohamed@route.com',
      phone: '01012345678',
    });
    expect(mockedSaveObject).toHaveBeenCalledWith('user_profile', {
      name: 'Mohamed Updated',
      email: 'mohamed@route.com',
      phone: '01012345678',
    });
  });

  it('renders DefaultErrorView on verifyToken failure and retries', async () => {
    mockedVerifyToken
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({
        message: 'verified',
        decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
      });
    mockedGetAddresses.mockResolvedValue({ data: [] });

    const { tree } = renderProfileTab();
    await flushPromises();

    expect(tree.root.findByProps({ testID: 'account.error' })).toBeTruthy();

    await act(async () => {
      tree.root.findByProps({ testID: 'account.error.retry' }).props.onPress();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      tree.root.findByProps({ testID: 'account.input.fullName' }).props.value,
    ).toBe('Mohamed Ali');
  });

  it('confirms Sign Out modal, clears token & user_profile, and resets to login', async () => {
    mockedVerifyToken.mockResolvedValueOnce({
      message: 'verified',
      decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
    });
    mockedGetAddresses.mockResolvedValueOnce({ data: [] });

    const { tree } = renderProfileTab();
    await flushPromises();

    act(() => {
      tree.root.findByProps({ testID: 'account.button.signOut' }).props.onPress();
    });

    await act(async () => {
      await tree.root
        .findByProps({ testID: 'account.signOut.confirm' })
        .props.onPress();
    });

    expect(mockedRemoveItem).toHaveBeenCalledWith('token');
    expect(mockedRemoveItem).toHaveBeenCalledWith('user_profile');
    expect(mockedResetToLogin).toHaveBeenCalledTimes(1);
  });

  it('AC-004: blocks updateMe and displays inline error when email is invalid', async () => {
    mockedVerifyToken.mockResolvedValueOnce({
      message: 'verified',
      decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
    });
    mockedGetAddresses.mockResolvedValueOnce({ data: [] });

    const { tree } = renderProfileTab();
    await flushPromises();

    act(() => {
      tree.root.findByProps({ testID: 'account.edit.email' }).props.onPress();
    });

    act(() => {
      tree.root
        .findByProps({ testID: 'account.input.email' })
        .props.onChangeText('not-an-email');
    });

    await act(async () => {
      await tree.root
        .findByProps({ testID: 'account.button.save' })
        .props.onPress();
    });

    expect(mockedUpdateMe).not.toHaveBeenCalled();
    expect(
      tree.root.findByProps({ testID: 'account.input.email.error' }),
    ).toBeTruthy();
  });

  it('AC-007: canceling SignOutConfirmModal preserves session and does not redirect', async () => {
    mockedVerifyToken.mockResolvedValueOnce({
      message: 'verified',
      decoded: { id: 'u1', name: 'Mohamed Ali', role: 'user' },
    });
    mockedGetAddresses.mockResolvedValueOnce({ data: [] });

    const { tree } = renderProfileTab();
    await flushPromises();

    act(() => {
      tree.root.findByProps({ testID: 'account.button.signOut' }).props.onPress();
    });

    act(() => {
      tree.root
        .findByProps({ testID: 'account.signOut.cancel' })
        .props.onPress();
    });

    expect(mockedRemoveItem).not.toHaveBeenCalled();
    expect(mockedResetToLogin).not.toHaveBeenCalled();
  });
});
