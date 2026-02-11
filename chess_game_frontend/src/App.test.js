import { render, screen } from '@testing-library/react';
import App from './App';

test('renders chessboard and status', () => {
  render(<App />);

  expect(screen.getByRole('grid', { name: /chessboard/i })).toBeInTheDocument();
  expect(screen.getByRole('status')).toBeInTheDocument();

  // Move history card header
  expect(screen.getByText(/move history/i)).toBeInTheDocument();
});
