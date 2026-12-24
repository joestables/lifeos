package uk.joestables.lifeos

import android.speech.SpeechRecognizer
import org.junit.Assert.assertEquals
import org.junit.Test

/** Why nothing was heard, as the page is told it (CHT-012). */
class SpeechTest {
    @Test
    fun saysWhyInThePagesWords() {
        assertEquals("nothing", Speech.reason(SpeechRecognizer.ERROR_NO_MATCH))
        assertEquals("nothing", Speech.reason(SpeechRecognizer.ERROR_SPEECH_TIMEOUT))
        assertEquals("offline", Speech.reason(SpeechRecognizer.ERROR_NETWORK))
        assertEquals("denied", Speech.reason(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS))
        assertEquals("failed", Speech.reason(SpeechRecognizer.ERROR_RECOGNIZER_BUSY))
    }
}
