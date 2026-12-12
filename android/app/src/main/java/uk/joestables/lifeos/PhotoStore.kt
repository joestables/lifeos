package uk.joestables.lifeos

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.math.max

/**
 * The Today widget's photos (WID-002 3): a garment's, a Meal's or its
 * Recipe's, each kept on the phone as the 32dp lead it is drawn as, cut
 * square and rounded to the TypeTile's corners, so they show with no signal
 * (WID-002 12). Fetched from the links device-plan and the app gave; those
 * no longer on the widget are let go.
 */
object PhotoStore {
    private fun dir(context: Context) = File(context.filesDir, "widget-photos")

    private fun fileOf(context: Context, path: String): File {
        val hash = MessageDigest.getInstance("SHA-1").digest(path.toByteArray())
            .joinToString("") { "%02x".format(it) }
        return File(dir(context), "$hash.png")
    }

    /** Fetches the photos the widget shows and hasn't yet; throws when there's no signal. */
    fun fetch(context: Context) {
        val folder = dir(context).apply { mkdirs() }
        val paths = PlanStore.photoPaths(context)
        val wanted = paths.map { fileOf(context, it).name }.toSet()
        folder.listFiles()?.filter { it.name !in wanted }?.forEach { it.delete() }
        var offline: IOException? = null
        for (path in paths) {
            val file = fileOf(context, path)
            if (file.exists()) continue
            val link = PlanStore.photoLink(context, path) ?: continue
            try {
                val bytes = download(link) ?: continue
                val lead = lead(context, bytes) ?: continue
                val part = File(folder, file.name + ".part")
                part.outputStream().use { lead.compress(Bitmap.CompressFormat.PNG, 100, it) }
                part.renameTo(file)
            } catch (e: IOException) {
                offline = e
            }
        }
        offline?.let { throw it }
    }

    private fun download(link: String): ByteArray? {
        val connection = URL(link).openConnection() as HttpURLConnection
        connection.connectTimeout = 15_000
        connection.readTimeout = 15_000
        try {
            val status = connection.responseCode
            // Gone, or its link expired: the next plan brings a new one.
            if (status in 400..499) return null
            if (status !in 200..299) throw IOException("photo: $status")
            return connection.inputStream.use { it.readBytes() }
        } finally {
            connection.disconnect()
        }
    }

    /** The photo cut square from its middle, at 32dp, with the TypeTile's 10dp corners. */
    private fun lead(context: Context, bytes: ByteArray): Bitmap? {
        val density = context.resources.displayMetrics.density
        val size = max(1, (32 * density).toInt())
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        var sample = 1
        while (minOf(bounds.outWidth, bounds.outHeight) / (sample * 2) >= size) sample *= 2
        val photo = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample })
            ?: return null
        val scale = size.toFloat() / minOf(photo.width, photo.height)
        val matrix = Matrix().apply {
            setScale(scale, scale)
            postTranslate((size - photo.width * scale) / 2f, (size - photo.height * scale) / 2f)
        }
        val shader = BitmapShader(photo, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP).apply { setLocalMatrix(matrix) }
        val out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val radius = 10 * density
        Canvas(out).drawRoundRect(
            RectF(0f, 0f, size.toFloat(), size.toFloat()),
            radius,
            radius,
            Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply { this.shader = shader },
        )
        photo.recycle()
        return out
    }

    /** A photo's lead, faded to 55% on a done row as on Home; null until it's fetched. */
    fun bitmap(context: Context, path: String, faded: Boolean): Bitmap? {
        val file = fileOf(context, path)
        if (!file.exists()) return null
        val lead = BitmapFactory.decodeFile(file.path) ?: return null
        if (!faded) return lead
        val out = Bitmap.createBitmap(lead.width, lead.height, Bitmap.Config.ARGB_8888)
        Canvas(out).drawBitmap(lead, 0f, 0f, Paint().apply { alpha = (0.55f * 255).toInt() })
        lead.recycle()
        return out
    }

    fun clear(context: Context) {
        dir(context).deleteRecursively()
    }
}
