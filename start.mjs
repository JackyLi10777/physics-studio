// Run from the downloaded folder with Node.js. No school credentials are used.
try {
  const {prepare} = await import('./tools/prepare.mjs');
  await prepare();
  if (process.argv.includes('--test')) {
    await import('./.studio/tests/run.mjs');
  } else {
    await import('./trial/server.mjs');
  }
} catch (error) {
  if (error.code === 'ERR_MODULE_NOT_FOUND' && /package '(fflate|jsdom)'/.test(error.message)) {
    console.error('Install the local dependencies with npm ci --ignore-scripts before starting.');
  } else {
    console.error(error.cause || error);
  }
  process.exitCode = 1;
}
