import Swal from 'sweetalert2';

export async function confirmDelete(name) {
    const result = await Swal.fire({
        title: 'Excluir este local?',
        text: `"${name}" sai da sua lista. Não dá para desfazer.`,
        showCancelButton: true,
        confirmButtonText: 'Excluir',
        cancelButtonText: 'Cancelar',
        reverseButtons: true,
        focusCancel: true,
        buttonsStyling: false,
        background: 'rgb(20 16 48 / 0.95)',
        color: '#ffffff',
        backdrop: 'rgb(20 16 48 / 0.6)',
        customClass: {
            popup: 'rounded-card border border-white/20',
            title: 'text-xl font-extrabold',
            htmlContainer: 'text-mist',
            actions: 'gap-3',
            confirmButton: 'rounded-full bg-red-200 px-5 py-3 font-semibold text-dusk-night hover:bg-red-100',
            cancelButton: 'rounded-full px-5 py-3 font-semibold text-white hover:underline',
        },
    });

    return result.isConfirmed;
}
