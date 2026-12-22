import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Parallel work copies live under .claude/worktrees; the dev server must not watch them.
    watch: { ignored: ['**/.claude/**', '**/dist/**'] },
  },
});
