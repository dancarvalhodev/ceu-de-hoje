import { Link, usePage } from '@inertiajs/react';
import CloudIcon from '../Components/icons/CloudIcon';
import MoonIcon from '../Components/icons/MoonIcon';
import PlanetIcon from '../Components/icons/PlanetIcon';

const FEATURES = [
    {
        Icon: CloudIcon,
        title: 'Nuvens de agora',
        text: 'A cobertura de nuvens do seu local neste momento, direto da previsão do Open-Meteo.',
    },
    {
        Icon: MoonIcon,
        title: 'Fase da lua',
        text: 'Quanto da lua está iluminada hoje. Lua cheia clareia o céu e esconde as estrelas mais fracas.',
    },
    {
        Icon: PlanetIcon,
        title: 'Planetas visíveis',
        text: 'Quais planetas estão acima do horizonte agora e se dá para ver a olho nu ou só com telescópio.',
    },
];

const STEPS = [
    {
        title: 'Cadastre seu local',
        text: 'Digite latitude e longitude ou use o botão "Usar minha localização". Dá para ter vários locais.',
    },
    {
        title: 'Veja a nota do céu',
        text: 'Uma pontuação de 0 a 10 que junta nuvens e lua. O fundo da tela muda de cor com ela.',
    },
    {
        title: 'Receba o aviso',
        text: 'Todo dia às 20h, se algum local seu tiver nota 7 ou mais, chega um e-mail dizendo que vale a pena sair.',
    },
];

// Full class names, never built from strings: Tailwind only finds classes written out in the code
const BANDS = [
    { range: '7 a 10', label: 'Céu bom', text: 'Pouca nuvem e pouca lua: hora de observar.', className: 'sky-good' },
    { range: '4 a 6,9', label: 'Razoável', text: 'Dá para ver a lua, planetas e estrelas brilhantes.', className: 'sky-fair' },
    { range: '0 a 3,9', label: 'Céu ruim', text: 'Nublado ou com lua forte: melhor deixar para outro dia.', className: 'sky-poor' },
];

export default function Home() {
    const { auth, urls } = usePage().props;
    const isGuest = auth.user === null;

    return (
        <div className="space-y-8">
            <section className="glass rounded-card p-6 sm:p-8">
                <h1 className="text-2xl font-extrabold sm:text-3xl">O céu está bom para observar agora?</h1>

                <p className="mt-4 text-mist">
                    Cadastre o lugar de onde você observa. O Céu de Hoje cruza as nuvens de agora com a fase da
                    lua, dá uma pontuação de observabilidade de 0 a 10 e avisa por e-mail quando vale a pena.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {isGuest && (
                        <>
                            <Link href={urls.register} className="button-primary text-center">Criar conta grátis</Link>
                            <Link href={urls.login} className="rounded-full px-5 py-3 text-center font-semibold hover:underline">
                                Já tenho conta
                            </Link>
                        </>
                    )}

                    {!isGuest && (
                        <>
                            <Link href={urls.sky} className="button-primary text-center">Ver o céu agora</Link>
                            <Link href={urls.locations} className="rounded-full px-5 py-3 text-center font-semibold hover:underline">
                                Meus locais
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <section aria-labelledby="features-title">
                <h2 id="features-title" className="text-xl font-extrabold">O que ele olha por você</h2>

                <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                    {FEATURES.map(({ Icon, title, text }) => (
                        <li key={title} className="glass rounded-card p-5">
                            <Icon className="h-8 w-8 text-mist" />
                            <h3 className="mt-3 font-semibold">{title}</h3>
                            <p className="mt-1 text-sm text-haze">{text}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="steps-title" className="glass rounded-card p-6 sm:p-8">
                <h2 id="steps-title" className="text-xl font-extrabold">Como funciona</h2>

                <ol className="mt-4 space-y-4">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="flex gap-4">
                            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white font-extrabold text-dusk-indigo">
                                {index + 1}
                            </span>
                            <div>
                                <h3 className="font-semibold">{step.title}</h3>
                                <p className="mt-1 text-sm text-haze">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section aria-labelledby="bands-title">
                <h2 id="bands-title" className="text-xl font-extrabold">O que a nota quer dizer</h2>

                <p className="mt-2 text-sm text-haze">
                    A nota começa em 10. As nuvens tiram na mesma proporção (céu fechado dá 0) e a lua tira até a
                    metade (nova não tira nada, cheia tira metade).
                </p>

                <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                    {BANDS.map((band) => (
                        <li key={band.label} className="glass flex gap-4 rounded-card p-5 sm:flex-col">
                            <span aria-hidden="true" className={`h-12 w-12 shrink-0 rounded-field border border-white/25 ${band.className}`} />
                            <div>
                                <p className="font-semibold">{band.label} <span className="text-haze">· {band.range}</span></p>
                                <p className="mt-1 text-sm text-haze">{band.text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="install-title" className="glass rounded-card p-6 sm:p-8">
                <h2 id="install-title" className="text-xl font-extrabold">Tenha na tela inicial</h2>

                <p className="mt-2 text-sm text-haze">
                    O Céu de Hoje pode ser instalado como app no celular e no computador. No Chrome e no Edge, use o
                    ícone de instalar na barra de endereço ou "Adicionar à tela inicial" no Android. No iPhone, abra
                    no Safari e toque em Compartilhar → "Adicionar à Tela de Início".
                </p>
            </section>
        </div>
    );
}
