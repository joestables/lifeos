package uk.joestables.lifeos

import android.content.Context
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.roundToInt

/** A day's weather as Home shows it (TDY-008): its sky, high and low in °C. */
class WidgetWeather(val sky: Int, val high: String, val low: String)

/**
 * The Today widget's weather (WID-002 1): the forecast for the Wardrobe's
 * place, fetched by the phone from Open-Meteo as the app's is (ADR-0068 3;
 * only the coordinates are sent), kept so it shows with no signal, and
 * fetched afresh at most every half hour.
 */
object WeatherStore {
    private const val KEY = "plan_weather"
    private const val FRESH = 30 * 60_000L

    /** Fetches the place's forecast; throws when there's no signal. Nothing without a place. */
    fun fetch(context: Context) {
        val prefs = Prefs.of(context)
        val place = prefs.getString(PlanStore.PLACE, null)?.let { runCatching { JSONObject(it) }.getOrNull() }
        if (place == null) {
            prefs.edit().remove(KEY).apply()
            return
        }
        val where = "${place.optDouble("latitude")},${place.optDouble("longitude")}"
        val kept = prefs.getString(KEY, null)?.let { runCatching { JSONObject(it) }.getOrNull() }
        if (kept != null && kept.optString("place") == where &&
            System.currentTimeMillis() - kept.optLong("at") < FRESH
        ) {
            return
        }
        val url = "https://api.open-meteo.com/v1/forecast?latitude=${place.optDouble("latitude")}" +
            "&longitude=${place.optDouble("longitude")}" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=16"
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.connectTimeout = 15_000
        connection.readTimeout = 15_000
        val body = try {
            val status = connection.responseCode
            if (status !in 200..299) throw IOException("forecast: $status")
            connection.inputStream.bufferedReader().use { it.readText() }
        } finally {
            connection.disconnect()
        }
        val daily = JSONObject(body).optJSONObject("daily") ?: return
        val days = JSONObject()
        val time = daily.optJSONArray("time") ?: return
        for (i in 0 until time.length()) {
            val code = daily.optJSONArray("weather_code")?.opt(i) as? Number ?: continue
            val high = daily.optJSONArray("temperature_2m_max")?.opt(i) as? Number ?: continue
            val low = daily.optJSONArray("temperature_2m_min")?.opt(i) as? Number ?: continue
            days.put(
                time.optString(i),
                JSONObject().put("code", code.toInt())
                    .put("high", high.toDouble().roundToInt())
                    .put("low", low.toDouble().roundToInt()),
            )
        }
        prefs.edit().putString(
            KEY,
            JSONObject().put("place", where).put("at", System.currentTimeMillis()).put("days", days).toString(),
        ).apply()
    }

    /** A day's weather, or null with no forecast for it. */
    fun of(context: Context, day: String): WidgetWeather? {
        val kept = Prefs.of(context).getString(KEY, null)?.let { runCatching { JSONObject(it) }.getOrNull() }
            ?: return null
        val d = kept.optJSONObject("days")?.optJSONObject(day) ?: return null
        return WidgetWeather(skyOf(d.optInt("code")), degrees(d.optInt("high")), degrees(d.optInt("low")))
    }

    /** A temperature as a forecast writes it, a minus sign before one below zero. */
    private fun degrees(c: Int) = if (c < 0) "−${-c}°" else "$c°"

    /** WMO weather codes to the few skies drawn, as weather.ts's skyOf (ADR-0068 6). */
    private fun skyOf(code: Int): Int = when {
        code == 0 -> R.drawable.ic_sky_sun
        code <= 2 -> R.drawable.ic_sky_sun_cloud
        code == 3 -> R.drawable.ic_sky_cloud
        code == 45 || code == 48 -> R.drawable.ic_sky_fog
        code in 51..57 -> R.drawable.ic_sky_drizzle
        code in 61..67 || code in 80..82 -> R.drawable.ic_sky_rain
        code in 71..77 || code == 85 || code == 86 -> R.drawable.ic_sky_snow
        code >= 95 -> R.drawable.ic_sky_thunder
        else -> R.drawable.ic_sky_cloud
    }
}
