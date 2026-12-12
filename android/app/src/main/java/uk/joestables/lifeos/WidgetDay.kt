package uk.joestables.lifeos

import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.ceil
import kotlin.math.max

/** A bit of a row's detail line (today-widget.ts's WidgetBit). */
class WidgetBit(val text: String, val icon: String?, val red: Boolean, val swatch: String?)

/** A row of the Today widget (today-widget.ts's WidgetRow): Home's row made small. */
class WidgetRow(json: JSONObject) {
    val id: String = json.optString("id")
    val type: String = json.optString("type")
    val colour: String = json.optString("colour")
    val title: String = json.optString("title")
    val lead: String = json.optString("lead", "tile")
    val photo: String? = text(json, "photo")
    val detail: List<WidgetBit> = objects(json.optJSONArray("detail")).map {
        WidgetBit(it.optString("text"), text(it, "icon"), it.optBoolean("red"), text(it, "swatch"))
    }
    val done: Boolean = json.optBoolean("done")
    val late: Boolean = json.optBoolean("late")
    val ends: Long? = text(json, "ends")?.let { ReminderSync.epochMillis(it) }
    val starts: Long? = text(json, "starts")?.let { ReminderSync.epochMillis(it) }
    val alerts: List<Long> = (0 until (json.optJSONArray("alerts")?.length() ?: 0))
        .mapNotNull { i -> json.optJSONArray("alerts")?.optString(i)?.let { ReminderSync.epochMillis(it) } }
        .sorted()
    val open: String = json.optString("open").ifEmpty { "/item/$id" }

    /** An Event ended, a Reminder's Alerts all gone off: ticked, as on Home (TDY-003); a Meal never fades. */
    fun gone(now: Long): Boolean = !done && type != "meal" && ends != null && ends <= now

    /** Done or gone by: its lead faded and ticked, its title quieter (WID-002 4). */
    fun ticked(now: Long): Boolean = done || gone(now)

    /** The time a small widget shows beside its title: the detail's first bit, when it is a time. */
    val time: String? get() = detail.firstOrNull()?.text?.takeIf { Regex("^\\d{1,2}:\\d{2}").containsMatchIn(it) }
}

class WidgetSection(val key: String, val aside: String?, val rows: List<WidgetRow>)

/** What comes next on the day (TDY-002 2): its row, and when, or null when it's going on now. */
class WidgetNext(val row: WidgetRow, val at: Long?)

/**
 * The day the Today widget shows, worked out on the phone from what Home
 * sent (WID-002): the sections' counts, what comes next and how long until
 * it, which change with the time and a tick, not only when the day does.
 */
object WidgetDay {
    fun sections(json: JSONArray?): List<WidgetSection> = objects(json).map { s ->
        WidgetSection(s.optString("key"), text(s, "aside"), objects(s.optJSONArray("rows")).map { WidgetRow(it) })
    }

    /** The heading's words at the right, as Home's (home-sections.tsx): "1 of 3 done", "2 left", "1 of 2 eaten", the outfit's name. */
    fun aside(section: WidgetSection, now: Long): String? = when (section.key) {
        "schedule" -> section.rows.count { it.ticked(now) }.takeIf { it > 0 }?.let { "$it of ${section.rows.size} done" }
        "tasks" -> section.rows.count { !it.done }.takeIf { it > 0 }?.let { "$it left" }
        "meals" -> section.rows.filter { it.type == "meal" }.let { meals ->
            meals.count { it.done }.takeIf { it > 0 }?.let { "$it of ${meals.size} eaten" }
        }
        else -> section.aside
    }

    /**
     * What comes next today: of the Schedule's Reminders, the one whose
     * first Alert is soonest still to come; of its Events at a time, one
     * going on now first, else the soonest to start.
     */
    fun next(sections: List<WidgetSection>, now: Long): WidgetNext? {
        var soonest: WidgetNext? = null
        for (row in sections.firstOrNull { it.key == "schedule" }?.rows.orEmpty()) {
            if (row.done) continue
            val at: Long? = when {
                row.type == "reminder" -> row.alerts.firstOrNull { it > now } ?: continue
                row.starts != null -> {
                    if (row.starts > now) {
                        row.starts
                    } else if ((row.ends ?: row.starts) > now) {
                        return WidgetNext(row, null)
                    } else {
                        continue
                    }
                }
                else -> continue
            }
            val best = soonest?.at
            if (at != null && (best == null || at < best)) soonest = WidgetNext(row, at)
        }
        return soonest
    }

    /** "In 50 min", "In 2 h", "In 2 h 10 min", or "Now" (TDY-002 2). */
    fun until(at: Long?, now: Long): String {
        if (at == null) return "Now"
        val minutes = ceil((at - now) / 60_000.0).toLong()
        if (minutes <= 0) return "Now"
        if (minutes < 60) return "In $minutes min"
        val h = minutes / 60
        val m = minutes % 60
        return if (m == 0L) "In $h h" else "In $h h $m min"
    }

    /**
     * When the widget must be drawn again for the time alone (WID-002 5):
     * as the next one's countdown changes, each minute in the hour before
     * it and every five minutes before that, and as anything starts, ends
     * or has an Alert go off. Null when nothing more changes today.
     */
    fun redrawAt(sections: List<WidgetSection>, now: Long): Long? {
        val moments = sections.flatMap { s -> s.rows.flatMap { listOfNotNull(it.ends, it.starts) + it.alerts } }
            .filter { it > now }
            .toMutableList()
        next(sections, now)?.at?.let { at ->
            val left = at - now
            moments += if (left <= 3_600_000) {
                // The moment the minutes left, rounded up, drop by one.
                now + ((left - 1) % 60_000) + 1
            } else {
                minOf(now + 300_000, at - 3_600_000)
            }
        }
        return moments.minOrNull()?.let { max(it, now + 1_000) }
    }
}

private fun objects(array: JSONArray?): List<JSONObject> =
    (0 until (array?.length() ?: 0)).mapNotNull { array?.optJSONObject(it) }

private fun text(json: JSONObject, key: String): String? =
    if (json.isNull(key)) null else json.optString(key).takeIf { it.isNotEmpty() }
