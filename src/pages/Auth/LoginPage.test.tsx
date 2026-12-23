import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { AuthContext } from '../../context/AuthContext';

const renderLoginPage = (loginMock = jest.fn()) => {
  return render(
    <AuthContext.Provider
      value={{
        user: null,
        isAuthenticated: false,
        login: loginMock,
        register: jest.fn(),
        logout: jest.fn(),
      }}
    >
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
};

describe('LoginPage', () => {
  it('shows validation error when fields are empty', async () => {
    renderLoginPage();

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please enter both email and password.',
    );
  });

  it('calls login with trimmed email and password on submit', async () => {
    const loginMock = jest.fn().mockResolvedValue(undefined);
    renderLoginPage(loginMock);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: '  test@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('displays error message when login fails', async () => {
    const loginMock = jest.fn().mockRejectedValue(new Error('Invalid credentials'));
    renderLoginPage(loginMock);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'wrong@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });
});