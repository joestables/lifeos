package uk.joestables.lifeos

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.action.ActionCallback
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

private val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()

/** A Task's ring pressed on the Today widget: ticked or unticked at once (WID-002 6). */
class TickAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val item = parameters[ITEM] ?: return
        PlanStore.tick(context, item, parameters[DONE] ?: true)
    }

    companion object {
        val ITEM = ActionParameters.Key<String>("item")
        val DONE = ActionParameters.Key<Boolean>("done")
    }
}

/**
 * Sends a tick from the widget to notification-action, proved by the
 * device's secret (ADR-0064); tried again until there's signal, then the
 * day fetched afresh, as LifeOS has it.
 */
class TickWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val prefs = Prefs.of(applicationContext)
        val url = prefs.getString(Prefs.ACTION_URL, null) ?: return Result.failure()
        val apikey = prefs.getString(Prefs.API_KEY, null) ?: return Result.failure()
        val item = inputData.getString("item") ?: return Result.failure()
        val done = inputData.getBoolean("done", true)
        val body = JSONObject()
            .put("device", prefs.getString(Prefs.DEVICE, null) ?: return Result.failure())
            .put("secret", prefs.getString(Prefs.SECRET, null) ?: return Result.failure())
            .put("item", item)
            .put("done", done)
            .toString()
        return try {
            val connection = URL(url).openConnection() as HttpURLConnection
            connection.requestMethod = "POST"
            connection.setRequestProperty("Content-Type", "application/json")
            connection.setRequestProperty("apikey", apikey)
            connection.doOutput = true
            connection.connectTimeout = 15_000
            connection.readTimeout = 15_000
            connection.outputStream.use { it.write(body.toByteArray()) }
            val status = connection.responseCode
            connection.disconnect()
            if (status !in 200..499) return Result.retry()
            // Sent, or refused (a Task deleted elsewhere): the day as LifeOS has it.
            PlanStore.ticked(applicationContext, item, done)
            SyncWorker.now(applicationContext)
            Result.success()
        } catch (_: IOException) {
            Result.retry()
        }
    }

    companion object {
        fun send(context: Context, item: String, done: Boolean) {
            WorkManager.getInstance(context).enqueueUniqueWork(
                "tick-$item",
                ExistingWorkPolicy.REPLACE,
                OneTimeWorkRequestBuilder<TickWorker>()
                    .setConstraints(online)
                    .setInputData(workDataOf("item" to item, "done" to done))
                    .build(),
            )
        }
    }
}

/** Fetches the widget's photos and weather when there's signal (WID-002 12), then redraws it. */
class MediaWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val photos = runCatching { PhotoStore.fetch(applicationContext) }
        val weather = runCatching { WeatherStore.fetch(applicationContext) }
        PlanStore.redraw(applicationContext)
        val offline = listOf(photos, weather).any { it.exceptionOrNull() is IOException }
        return if (offline) Result.retry() else Result.success()
    }

    companion object {
        fun now(context: Context) {
            WorkManager.getInstance(context).enqueueUniqueWork(
                "widget-media",
                ExistingWorkPolicy.REPLACE,
                OneTimeWorkRequestBuilder<MediaWorker>().setConstraints(online).build(),
            )
        }
    }
}

/**
 * Redraws the widget for the time alone (WID-002 5): the next one's
 * countdown, and rows starting, ending and going by. Not waking the phone:
 * asleep, Android holds it until it wakes.
 */
object Countdown {
    fun set(context: Context, at: Long?) {
        val alarms = context.getSystemService(AlarmManager::class.java)
        val intent = PendingIntent.getBroadcast(
            context, 0x434E, Intent(context, CountdownReceiver::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        if (at == null) {
            alarms.cancel(intent)
            return
        }
        try {
            alarms.setExact(AlarmManager.RTC, at, intent)
        } catch (_: SecurityException) {
            alarms.set(AlarmManager.RTC, at, intent)
        }
    }
}

class CountdownReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        PlanStore.redraw(context)
    }
}
