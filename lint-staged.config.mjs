const q = (files) => files.map((f) => `"${f}"`).join(' ');
const isFrontendCode = (f) => /[\\/]frontend[\\/].*\.(ts|tsx|js|jsx|mjs|mts)$/.test(f);

// One catch-all task, so no file is ever handled by two tasks at once.
export default {
  '*': (files) => {
    const commands = [`prettier --write --ignore-unknown ${q(files)}`];

    const frontend = files.filter(isFrontendCode);
    if (frontend.length > 0) {
      commands.push(`bun run --cwd frontend lint:files ${q(frontend)}`);
    }
    if (files.some((f) => f.endsWith('.java'))) {
      commands.push('bun scripts/mvn.mjs spotless:apply');
    }
    return commands;
  },
};
