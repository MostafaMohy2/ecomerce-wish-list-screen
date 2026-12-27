import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { TextInput } from 'react-native';
import { AppTextField } from '../../../lib/core/components/AppTextField';
import { AppColors } from '../../../lib/core/theme/AppTheme';

describe('AppTextField', () => {
  it('renders read-only outlined field and invokes trailing action press', () => {
    const onTrailingActionPress = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      tree = ReactTestRenderer.create(
        <AppTextField
          testID="account.input.email"
          trailingActionTestID="account.edit.email"
          label="Your E-mail"
          value="user@example.com"
          onChangeText={jest.fn()}
          editable={false}
          trailingActionIcon="create-outline"
          trailingActionLabel="Edit email"
          onTrailingActionPress={onTrailingActionPress}
        />,
      );
    });

    const input = tree!.root.findByType(TextInput);
    expect(input.props.editable).toBe(false);
    expect(input.props.accessibilityState).toEqual({ disabled: true });

    const editBtn = tree!.root.findByProps({
      testID: 'account.edit.email',
    });
    expect(editBtn.props.accessibilityRole).toBe('button');
    expect(editBtn.props.accessibilityLabel).toBe('Edit email');

    act(() => {
      editBtn.props.onPress();
    });
    expect(onTrailingActionPress).toHaveBeenCalledTimes(1);
  });

  it('toggles password visibility via eye icon button', () => {
    const onTogglePasswordVisibility = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      tree = ReactTestRenderer.create(
        <AppTextField
          testID="pw.input"
          label="Password"
          value="secret123"
          onChangeText={jest.fn()}
          isPassword
          isPasswordVisible={false}
          onTogglePasswordVisibility={onTogglePasswordVisibility}
          passwordToggleLabel="Show password"
        />,
      );
    });

    expect(tree!.root.findByType(TextInput).props.secureTextEntry).toBe(true);

    const toggleBtn = tree!.root.findByProps({
      testID: 'pw.input.togglePassword',
    });
    act(() => {
      toggleBtn.props.onPress();
    });
    expect(onTogglePasswordVisibility).toHaveBeenCalledTimes(1);

    act(() => {
      tree!.update(
        <AppTextField
          testID="pw.input"
          label="Password"
          value="secret123"
          onChangeText={jest.fn()}
          isPassword
          isPasswordVisible
          onTogglePasswordVisibility={onTogglePasswordVisibility}
          passwordToggleLabel="Hide password"
        />,
      );
    });
    expect(tree!.root.findByType(TextInput).props.secureTextEntry).toBe(false);
  });

  it('renders inline error message with polite live region and WCAG AA color', () => {
    let tree: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      tree = ReactTestRenderer.create(
        <AppTextField
          testID="account.input.phone"
          label="Your mobile number"
          value="123"
          onChangeText={jest.fn()}
          error="Please enter a valid Egyptian mobile number."
        />,
      );
    });

    const errorText = tree!.root.findByProps({
      testID: 'account.input.phone.error',
    });
    expect(errorText.props.accessibilityLiveRegion).toBe('polite');
    expect(errorText.props.children).toBe(
      'Please enter a valid Egyptian mobile number.',
    );
    expect(errorText.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: AppColors.error }),
      ]),
    );
  });
});
