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
        <>
            <h1 className="text-2xl font-bold">Entrar</h1>

            <form onSubmit={handleSubmit} className="mt-6 max-w-sm space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm">E-mail</label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(event) => setData('email', event.target.value)}
                        required
                        autoFocus
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                    />
                    {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm">Senha</label>
                    <input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(event) => setData('password', event.target.value)}
                        required
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                    />
                    {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded bg-indigo-600 px-4 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-50 sm:w-auto sm:py-2"
                >
                    Entrar
                </button>
            </form>
        </>
    );
}
