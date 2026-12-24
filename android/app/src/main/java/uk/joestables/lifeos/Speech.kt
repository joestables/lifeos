package uk.joestables.lifeos

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

/**
 * What I say, as words (CHT-012): Android's own speech recogniser, so
 * LifeOS never has the sound. One listening at a time, ended by a pause, by
 * `stop`, or by leaving the app. All of it on the main thread, as Android asks.
 */
class Speech(private val context: Context) {
    private var recogniser: SpeechRecognizer? = null
    private var ended: ((words: String?, error: String?) -> Unit)? = null

    /** `heard` is told the words so far; `done` is called once, with the words or why there are none. */
    fun listen(language: String, heard: (String) -> Unit, done: (words: String?, error: String?) -> Unit) {
        end(null, "stopped")
        ended = done
        var soFar = ""
        recogniser = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onPartialResults(results: Bundle?) {
                    val words = first(results)
                    if (words.isNotBlank()) {
                        soFar = words
                        heard(words)
                    }
                }

                override fun onResults(results: Bundle?) {
                    val words = first(results).ifBlank { soFar }
                    if (words.isBlank()) end(null, "nothing") else end(words, null)
                }

                // Cut short after some words were heard, those are kept.
                override fun onError(code: Int) =
                    if (soFar.isNotBlank()) end(soFar, null) else end(null, reason(code))

                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
            startListening(
                Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
                    .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true),
            )
        }
    }

    /** I've finished: what was heard is worked out and answered. */
    fun stop() {
        recogniser?.stopListening()
    }

    /** Leaving the app, or Chat closed: nothing more is heard. */
    fun cancel() = end(null, "stopped")

    private fun end(words: String?, error: String?) {
        val tell = ended
        ended = null
        recogniser?.destroy()
        recogniser = null
        tell?.invoke(words, error)
    }

    companion object {
        fun available(context: Context) = SpeechRecognizer.isRecognitionAvailable(context)

        private fun first(results: Bundle?) =
            results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()

        /** Android's code in the page's words: `nothing`, `offline`, `denied` or `failed`. */
        fun reason(code: Int): String = when (code) {
            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "nothing"
            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "offline"
            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "denied"
            else -> "failed"
        }
    }
}
