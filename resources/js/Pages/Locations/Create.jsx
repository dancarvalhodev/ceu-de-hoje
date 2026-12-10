import LocationForm from '../../Components/LocationForm';

export default function Create({ location, timezones, action }) {
    return (
        <section className="glass mx-auto max-w-md rounded-card p-6">
            <h1 className="text-2xl font-extrabold">Novo local</h1>

            <LocationForm
                location={location}
                timezones={timezones}
                action={action}
                method="post"
                submitLabel="Cadastrar"
                detectTimezone
            />
        </section>
    );
}
