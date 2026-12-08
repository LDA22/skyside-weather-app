// Maps a Weather API condition code to one of four background categories.
// Full code list: https://www.weatherapi.com/docs/weather_conditions.json

const SNOW = new Set([
  1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225,
  1237, 1249, 1252, 1255, 1258, 1261, 1264, 1279, 1282
])

const RAIN = new Set([
  1063, 1087, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198,
  1201, 1240, 1243, 1246, 1273, 1276
])

export const BACKGROUND_KEYS = ['sunny', 'cloudy', 'rainy', 'snowy']

export function backgroundForCode(code) {
  const c = Number(code)
  if (c === 1000) return 'sunny'
  if (SNOW.has(c)) return 'snowy'
  if (RAIN.has(c)) return 'rainy'
  // 1003, 1006, 1009, 1030, 1135, 1147 and any unknown code
  return 'cloudy'
}
