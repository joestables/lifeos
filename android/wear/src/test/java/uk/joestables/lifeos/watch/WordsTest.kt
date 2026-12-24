package uk.joestables.lifeos.watch

import org.junit.Assert.assertEquals
import org.junit.Test

/** The trial's results as Joe reads them out. */
class WordsTest {
    @Test
    fun saysHowLong() {
        assertEquals("0.0 s", Words.seconds(20))
        assertEquals("1.2 s", Words.seconds(1234))
        assertEquals("10.0 s", Words.seconds(9960))
    }

    @Test
    fun saysHowItReachedLifeos() {
        assertEquals("through the phone", Words.via(phone = true, wifi = false, mobile = false))
        assertEquals(
            "Reached LifeOS through the phone in 1.2 s, 0.4 s; 1 failed",
            Words.reached("through the phone", listOf(1234L, 400L, null)),
        )
        assertEquals("Connected by Wi-Fi, but couldn't reach LifeOS", Words.reached("by Wi-Fi", listOf(null)))
    }
}
