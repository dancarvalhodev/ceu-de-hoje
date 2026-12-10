import { useForm } from '@inertiajs/react';

export default function Login({ action }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    function handleSubmit(event) {
        event.preventDefault();
        post(action, {
            onFinish: () => reset('password'),
        });
    }

    return (
        <section className="glass mx-auto max-w-sm rounded-card p-6">
            <h1 className="text-2xl font-extrabold">Entrar</h1>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm text-haze">E-mail</label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(event) => setData('email', event.target.value)}
                        required
                        autoFocus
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

                <button type="submit" disabled={processing} className="button-primary">
                    Entrar
                </button>
            </form>
        </section>
    );
}
