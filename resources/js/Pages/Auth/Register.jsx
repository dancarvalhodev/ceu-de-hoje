import { useForm } from '@inertiajs/react';

export default function Register({ action }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event) {
        event.preventDefault();
        post(action, {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <section className="glass mx-auto max-w-sm rounded-card p-6">
            <h1 className="text-2xl font-extrabold">Criar conta</h1>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm text-haze">Nome</label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(event) => setData('name', event.target.value)}
                        required
                        autoFocus
                        className="field"
                    />
                    {errors.name && <p className="field-error">{errors.name}</p>}
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm text-haze">E-mail</label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(event) => setData('email', event.target.value)}
                        required
                        className="field"
                    />
                    {errors.email && <p className="field-error">{errors.email}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm text-haze">Senha</label>
                    <input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(event) => setData('password', event.target.value)}
                        required
                        className="field"
                    />
                    {errors.password && <p className="field-error">{errors.password}</p>}
                </div>

                <div>
                    <label htmlFor="password_confirmation" className="block text-sm text-haze">Confirme a senha</label>
                    <input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(event) => setData('password_confirmation', event.target.value)}
                        required
                        className="field"
                    />
                </div>

                <button type="submit" disabled={processing} className="button-primary">
                    Criar conta
                </button>
            </form>
        </section>
    );
}
