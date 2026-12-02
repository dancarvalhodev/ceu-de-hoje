import LocationForm from '../../Components/LocationForm';

export default function Edit({ location, timezones, action }) {
    return (
        <>
            <h1 className="text-2xl font-bold">Editar local</h1>

            <LocationForm
                location={location}
                timezones={timezones}
                action={action}
                method="put"
                submitLabel="Salvar"
            />
        </>
    );
}
