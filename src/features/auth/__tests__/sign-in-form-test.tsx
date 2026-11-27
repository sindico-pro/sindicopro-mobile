import { fireEvent, render, waitFor } from '@testing-library/react-native'

import { SignInForm } from '@/features/auth/components/sign-in-form'

describe('SignInForm', () => {
  it('valida os campos e envia credenciais válidas', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)
    const view = await render(<SignInForm onSubmit={onSubmit} />)

    await fireEvent.press(view.getByRole('button', { name: 'Entrar' }))

    expect(await view.findByText('E-mail inválido')).toBeTruthy()
    expect(view.getByText('Senha obrigatória')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()

    await fireEvent.changeText(view.getByLabelText('E-mail'), 'ana@example.com')
    await fireEvent.changeText(view.getByLabelText('Senha'), 'segredo')
    await fireEvent.press(view.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => {
      expect(onSubmit.mock.calls.at(-1)?.[0]).toEqual({
        email: 'ana@example.com',
        password: 'segredo',
      })
    })
  })

  it('mantém o e-mail preenchido quando a senha está incorreta', async () => {
    const onSubmit = jest.fn().mockResolvedValue(false)
    const view = await render(
      <SignInForm error="E-mail ou senha incorretos, ou conta indisponível." onSubmit={onSubmit} />,
    )

    await fireEvent.changeText(view.getByLabelText('E-mail'), 'ana@example.com')
    await fireEvent.changeText(view.getByLabelText('Senha'), 'senha-errada')
    await fireEvent.press(view.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'ana@example.com',
        password: 'senha-errada',
      })
    })

    expect(view.getByLabelText('E-mail').props.value).toBe('ana@example.com')
  })
})
