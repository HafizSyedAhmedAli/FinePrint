const q = (files) => files.map((f) => `"${f}"`).join(' ');

// Formatting only. Linting, types and tests run in CI.
export default {
  '*': (files) => {
    const commands = [`prettier --write --ignore-unknown ${q(files)}`];
    if (files.some((f) => f.endsWith('.java'))) {
      commands.push('bun scripts/mvn.mjs spotless:apply');
    }
    return commands;
  },
};
