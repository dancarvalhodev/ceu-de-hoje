import LocationForm from '../../Components/LocationForm';

export default function Edit({ location, timezones, action }) {
    return (
        <section className="glass mx-auto max-w-md rounded-card p-6">
            <h1 className="text-2xl font-extrabold">Editar local</h1>

            <LocationForm
                location={location}
                timezones={timezones}
                action={action}
                method="put"
                submitLabel="Salvar"
            />
        </section>
    );
}
