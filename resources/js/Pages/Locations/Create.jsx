import LocationForm from '../../Components/LocationForm';

export default function Create({ location, timezones, action }) {
    return (
        <>
            <h1 className="text-2xl font-bold">Novo local</h1>

            <LocationForm
                location={location}
                timezones={timezones}
                action={action}
                method="post"
                submitLabel="Cadastrar"
                detectTimezone
            />
        </>
    );
}
