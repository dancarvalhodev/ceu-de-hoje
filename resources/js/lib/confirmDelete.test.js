import Swal from 'sweetalert2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { confirmDelete } from './confirmDelete';

vi.mock('sweetalert2', () => ({
    default: { fire: vi.fn() },
}));

describe('confirmDelete', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    it('returns true when the user confirms', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });

        expect(await confirmDelete('Sítio em Cunha')).toBe(true);
    });

    it('returns false when the user cancels', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: false });

        expect(await confirmDelete('Sítio em Cunha')).toBe(false);
    });

    it('names the location and focuses Cancelar first', async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: false });

        await confirmDelete('Sítio em Cunha');

        const options = Swal.fire.mock.calls[0][0];
        expect(options.text).toContain('Sítio em Cunha');
        expect(options.focusCancel).toBe(true);
    });
});
