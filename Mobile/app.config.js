// app.config.js
// Extiende app.json con valores secretos que NO deben subirse a git.
// La clave de Google Maps se lee de .env.local (ignorado por git):
//   GOOGLE_MAPS_API_KEY=AIza...
// Así `expo prebuild` siempre la vuelve a poner en el AndroidManifest.
module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    console.warn(
      '\n⚠️  Falta GOOGLE_MAPS_API_KEY en Mobile/.env.local — el mapa no funcionará en Android.\n'
    );
  }

  return {
    ...config,
    android: {
      ...config.android,
      config: {
        ...config.android?.config,
        googleMaps: { apiKey },
      },
    },
  };
};
