package uk.joestables.lifeos

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.datastore.preferences.core.MutablePreferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.state.updateAppWidgetState
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * What the Today widget shows (WID-002, ADR-0064): today's and tomorrow's
 * Home, in its sections, kept on the phone so it shows with no signal and
 * turns to the new day at midnight with nothing to fetch; with the links to
 * its photos and the place its weather is for. Written by the app when they
 * change on the phone (`setPlan`), and fetched from device-plan when the
 * server says to look again, when the app opens, and every half hour. A
 * Task ticked on the widget is shown so at once, until LifeOS has it.
 */
object PlanStore {
    private const val KEY = "plan"
    /** Each photo's link, by its path in storage: `{ path: url }`. */
    private const val PHOTOS = "plan_photos"
    /** Where the weather is for: `{ latitude, longitude }`, or none. */
    const val PLACE = "plan_place"
    /** Tasks ticked or unticked on the widget, not yet sent: `{ item: done }`. */
    private const val TICKS = "plan_ticks"

    /**
     * The widget's own state (Glance's, read inside its composition, so a
     * running widget redraws when it changes): a stamp bumped whenever what
     * it shows changed on the phone.
     */
    val STAMP = longPreferencesKey("stamp")

    /** The phone's day, as Plan's days are named: "2026-11-06". */
    fun dayOf(at: Long = System.currentTimeMillis()): String =
        SimpleDateFormat("yyyy-MM-dd", Locale.UK).format(Date(at))

    private fun days(context: Context): JSONArray? =
        runCatching { JSONArray(Prefs.of(context).getString(KEY, null) ?: return null) }.getOrNull()

    /**
     * A day's sections, the Tasks ticked on the widget shown so; empty when
     * the phone holds none for it (not yet fetched, or kept by a version
     * before the sections).
     */
    fun sections(context: Context, day: String = dayOf()): List<WidgetSection> {
        val days = days(context) ?: return emptyList()
        val ticks = ticks(context)
        for (i in 0 until days.length()) {
            val d = days.optJSONObject(i) ?: continue
            if (d.optString("day") != day) continue
            val sections = d.optJSONArray("sections") ?: return emptyList()
            for (s in 0 until sections.length()) {
                val rows = sections.optJSONObject(s)?.optJSONArray("rows") ?: continue
                for (r in 0 until rows.length()) {
                    val row = rows.optJSONObject(r) ?: continue
                    if (!ticks.has(row.optString("id"))) continue
                    val done = ticks.optBoolean(row.optString("id"))
                    row.put("done", done)
                    if (done) {
                        // Done: no longer late, its date no longer red.
                        row.put("late", false)
                        val detail = row.optJSONArray("detail") ?: JSONArray()
                        for (b in 0 until detail.length()) detail.optJSONObject(b)?.remove("red")
                    }
                }
            }
            return WidgetDay.sections(sections)
        }
        return emptyList()
    }

    /** Every photo path the days' rows hold, for PhotoStore. */
    fun photoPaths(context: Context): Set<String> {
        val paths = mutableSetOf<String>()
        val days = days(context) ?: return paths
        for (i in 0 until days.length()) {
            for (section in WidgetDay.sections(days.optJSONObject(i)?.optJSONArray("sections"))) {
                section.rows.mapNotNullTo(paths) { it.photo }
            }
        }
        return paths
    }

    /** A photo's link, if the phone was given one. */
    fun photoLink(context: Context, path: String): String? =
        runCatching { JSONObject(Prefs.of(context).getString(PHOTOS, null) ?: "{}") }.getOrNull()
            ?.optString(path)?.takeIf { it.isNotEmpty() }

    private fun ticks(context: Context): JSONObject =
        runCatching { JSONObject(Prefs.of(context).getString(TICKS, null) ?: "{}") }.getOrNull() ?: JSONObject()

    /** Ticks or unticks a Task on the widget at once, and sends it when there's signal (WID-002 6). */
    fun tick(context: Context, item: String, done: Boolean) {
        val prefs = Prefs.of(context)
        prefs.edit().putString(TICKS, ticks(context).put(item, done).toString()).commit()
        redraw(context)
        TickWorker.send(context, item, done)
    }

    /** LifeOS has the tick: the widget shows what it says from now on, unless it was ticked again since. */
    fun ticked(context: Context, item: String, done: Boolean) {
        val ticks = ticks(context)
        if (ticks.has(item) && ticks.optBoolean(item) == done) {
            ticks.remove(item)
            Prefs.of(context).edit().putString(TICKS, ticks.toString()).commit()
        }
    }

    /** Whether the phone is signed in as a device, to show its Plan at all. */
    fun signedIn(context: Context): Boolean = Prefs.of(context).getString(Prefs.SECRET, null) != null

    /**
     * Keeps the days, their photos' links (added to those kept, as the app
     * and device-plan each sign their own) and the weather's place, redraws
     * the widget, and fetches what's new of the photos and the weather.
     */
    fun save(context: Context, days: JSONArray, photos: JSONObject?, place: JSONObject?) {
        val prefs = Prefs.of(context)
        val links = runCatching { JSONObject(prefs.getString(PHOTOS, null) ?: "{}") }.getOrNull() ?: JSONObject()
        photos?.keys()?.forEach { links.put(it, photos.optString(it)) }
        val edit = prefs.edit()
            .putString(KEY, days.toString())
            .putString(PHOTOS, links.toString())
            // The Add list's Types an earlier version kept, no longer wanted.
            .remove("plan_choices")
        if (place != null) edit.putString(PLACE, place.toString()) else edit.remove(PLACE)
        edit.apply()
        redraw(context)
        MediaWorker.now(context)
    }

    /** Changes every Today widget's state and redraws it. */
    private suspend fun each(context: Context, change: (MutablePreferences) -> Unit) {
        val widget = TodayWidget()
        for (id in GlanceAppWidgetManager(context).getGlanceIds(TodayWidget::class.java)) {
            updateAppWidgetState(context, id) { change(it) }
            widget.update(context, id)
        }
    }

    fun clear(context: Context) {
        Prefs.of(context).edit().remove(KEY).remove(PHOTOS).remove(PLACE).remove(TICKS).apply()
        PhotoStore.clear(context)
        redraw(context)
    }

    /** Fetches the two days from device-plan; throws when there's no signal, so the work is tried again. */
    fun fetch(context: Context) {
        val prefs = Prefs.of(context)
        val url = Prefs.alertsUrl(prefs)?.replace("device-alerts", "device-plan") ?: return
        val device = prefs.getString(Prefs.DEVICE, null) ?: return
        val secret = prefs.getString(Prefs.SECRET, null) ?: return
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.requestMethod = "POST"
        connection.setRequestProperty("Content-Type", "application/json")
        connection.setRequestProperty("apikey", prefs.getString(Prefs.API_KEY, "") ?: "")
        connection.doOutput = true
        connection.connectTimeout = 15_000
        connection.readTimeout = 15_000
        connection.outputStream.use {
            it.write(JSONObject().put("device", device).put("secret", secret).toString().toByteArray())
        }
        val status = connection.responseCode
        if (status == 403) {
            connection.disconnect()
            clear(context)
            return
        }
        if (status !in 200..299) {
            connection.disconnect()
            throw java.io.IOException("device-plan: $status")
        }
        val body = connection.inputStream.bufferedReader().use { it.readText() }
        connection.disconnect()
        val plan = JSONObject(body)
        save(context, plan.optJSONArray("days") ?: JSONArray(), plan.optJSONObject("photos"), plan.optJSONObject("place"))
    }

    /** Redraws every Today widget, off the main thread, and sets the turn at midnight and the next for the time alone. */
    fun redraw(context: Context) {
        val app = context.applicationContext
        Thread {
            runBlocking {
                each(app) {
                    it[STAMP] = System.currentTimeMillis()
                    // An Add list an earlier version left open, closed.
                    it.remove(booleanPreferencesKey("adding"))
                }
            }
        }.start()
        atMidnight(app)
        Countdown.set(app, WidgetDay.redrawAt(sections(app), System.currentTimeMillis()))
    }

    /** Wakes the widget just after midnight to show the new day (WID-002 5). */
    private fun atMidnight(context: Context) {
        val next = Calendar.getInstance().apply {
            add(Calendar.DAY_OF_YEAR, 1)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 5)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
        val intent = PendingIntent.getBroadcast(
            context, 0x504C, Intent(context, MidnightReceiver::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        context.getSystemService(AlarmManager::class.java)
            .setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, intent)
    }
}

/** Midnight: the widget turns to the new day, and fetches it afresh when there's signal. */
class MidnightReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        PlanStore.redraw(context)
        SyncWorker.now(context)
    }
}
