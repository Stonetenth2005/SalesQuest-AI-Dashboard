import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['test/**/*.test.ts'],
        // The default "forks" pool hangs on some Windows setups.
        pool: 'threads',
    },
});
