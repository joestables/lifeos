package uk.joestables.lifeos.watch

import android.Manifest
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Bundle
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * The watch's trial (ADR-0075, "To find out first"): how well and how fast it
 * hears, in two ways, and whether it reaches LifeOS, by the phone or Wi-Fi.
 * It knows nothing of anyone's, keeps nothing, and asks LifeOS's site only for
 * its public version file.
 */
class TrialActivity : Activity() {
    private lateinit var result: TextView
    private var started = 0L
    private var recogniser: SpeechRecognizer? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val screen = resources.displayMetrics
        val page = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            // Clear of a round screen's edge.
            setPadding(screen.widthPixels / 9, screen.heightPixels / 5, screen.widthPixels / 9, screen.heightPixels / 3)
        }
        result = TextView(this).apply {
            text = "Press one"
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, screen.heightPixels / 20)
        }
        page.addView(result)
        page.addView(button("Speak") { speakOnTheWatchsScreen() })
        page.addView(button("Speak here") { speakHere() })
        page.addView(button("Connection") { connection() })
        setContentView(
            ScrollView(this).apply {
                setBackgroundColor(Color.BLACK)
                addView(page)
                // The crown scrolls what has the focus.
                isFocusableInTouchMode = true
                requestFocus()
            },
        )
    }

    private fun button(words: String, press: () -> Unit) = Button(this).apply {
        text = words
        isAllCaps = false
        setOnClickListener { press() }
    }

    private fun since() = Words.seconds(SystemClock.elapsedRealtime() - started)

    private fun online() = if (via() == null) "no connection" else "connected ${via()}"

    // -- The watch's own listening screen --------------------------------------

    private fun speakOnTheWatchsScreen() {
        started = SystemClock.elapsedRealtime()
        try {
            startActivityForResult(speech(), SPEAK)
        } catch (_: ActivityNotFoundException) {
            result.text = "This watch has no listening screen"
        }
    }

    @Deprecated("Plain Activity has no other way")
    override fun onActivityResult(request: Int, code: Int, data: Intent?) {
        super.onActivityResult(request, code, data)
        if (request != SPEAK) return
        val words = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        result.text = if (code == RESULT_OK && words != null) {
            "“$words”\n${since()} in all, ${online()}"
        } else {
            "Nothing came back (code $code), ${online()}"
        }
    }

    // -- Listening inside the app ----------------------------------------------

    private fun speakHere() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), SPEAK)
            return
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            result.text = "This watch can't listen inside an app"
            return
        }
        recogniser?.destroy()
        result.text = "One moment"
        recogniser = SpeechRecognizer.createSpeechRecognizer(this).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {
                    result.text = "Listening"
                }

                override fun onPartialResults(results: Bundle?) {
                    first(results)?.let { result.text = it }
                }

                // Timed from the end of speaking: the wait I'd notice.
                override fun onEndOfSpeech() {
                    started = SystemClock.elapsedRealtime()
                }

                override fun onResults(results: Bundle?) {
                    result.text = "“${first(results) ?: ""}”\n${since()} after I stopped, ${online()}"
                }

                override fun onError(error: Int) {
                    result.text = "${Words.speechError(error)}, ${online()}"
                }

                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
            started = SystemClock.elapsedRealtime()
            startListening(speech().putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true))
        }
    }

    override fun onRequestPermissionsResult(request: Int, permissions: Array<out String>, granted: IntArray) {
        super.onRequestPermissionsResult(request, permissions, granted)
        if (granted.firstOrNull() == PackageManager.PERMISSION_GRANTED) speakHere()
        else result.text = "The microphone isn't allowed"
    }

    private fun first(results: Bundle?) =
        results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.ifBlank { null }

    private fun speech() = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-GB")

    // -- Reaching LifeOS -------------------------------------------------------

    /** How the watch is connected now; null when it isn't. */
    private fun via(): String? {
        val manager = getSystemService(ConnectivityManager::class.java)
        val now = manager.getNetworkCapabilities(manager.activeNetwork) ?: return null
        return Words.via(
            phone = now.hasTransport(NetworkCapabilities.TRANSPORT_BLUETOOTH),
            wifi = now.hasTransport(NetworkCapabilities.TRANSPORT_WIFI),
            mobile = now.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR),
        )
    }

    private fun connection() {
        val via = via()
        if (via == null) {
            result.text = "No connection"
            return
        }
        result.text = "Trying"
        thread {
            val tries = List(3) { reach() }
            runOnUiThread { result.text = Words.reached(via, tries) }
        }
    }

    /** How long LifeOS's site took to answer, or null if it didn't. */
    private fun reach(): Long? = runCatching {
        val from = SystemClock.elapsedRealtime()
        val http = URL("https://joestables.uk/android.json").openConnection() as HttpURLConnection
        try {
            http.connectTimeout = 15_000
            http.readTimeout = 15_000
            http.useCaches = false
            check(http.responseCode == 200)
            http.inputStream.use { it.readBytes() }
        } finally {
            http.disconnect()
        }
        SystemClock.elapsedRealtime() - from
    }.getOrNull()

    override fun onDestroy() {
        recogniser?.destroy()
        super.onDestroy()
    }

    private companion object {
        const val SPEAK = 1
    }
}
