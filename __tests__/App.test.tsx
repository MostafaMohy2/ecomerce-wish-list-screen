import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';

test('renders App without crashing', async () => {
  await act(async () => {
    ReactTestRenderer.create(<App />);
  });
});
