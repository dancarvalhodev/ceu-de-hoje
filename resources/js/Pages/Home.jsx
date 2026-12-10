export default function Home() {
    return (
        <section className="glass rounded-card p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold sm:text-3xl">O céu está bom para observar agora?</h1>

            <p className="mt-4 text-mist">
                Cadastre o lugar de onde você observa. O Céu de Hoje cruza as nuvens de agora com a fase da
                lua, dá uma pontuação de observabilidade de 0 a 10 e avisa por e-mail quando vale a pena.
            </p>
        </section>
    );
}
