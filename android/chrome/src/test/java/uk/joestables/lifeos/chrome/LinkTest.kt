package uk.joestables.lifeos.chrome

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** What the app says to the page (`tests/e2e/link-test.spec.ts` has the page's side). */
class LinkTest {
    private val kept = mutableListOf<String>()

    private fun answer(message: String) = Link.answer(message) { kept += it }

    @Test
    fun saysHello() {
        assertEquals("hello|1|143.0|16|", Link.hello("1", "143.0", "16", null))
        assertEquals("hello|1|143.0|16|Friday 09:00", Link.hello("1", "143.0", "16", "Friday 09:00"))
    }

    @Test
    fun answersWithHowMuchArrived() {
        assertEquals("pong|7|65536", answer("ping|7|" + "x".repeat(65536)))
        assertEquals("pong|8|3", answer("ping|8|a|b"))
        assertEquals(emptyList<String>(), kept)
    }

    @Test
    fun keepsWhatItIsGiven() {
        assertEquals("kept|1|12", answer("keep|1|Friday 09:00"))
        assertEquals(listOf("Friday 09:00"), kept)
    }

    @Test
    fun saysNothingToAnythingElse() {
        assertNull(answer("hello"))
        assertNull(answer("delete|1|everything"))
        assertEquals(emptyList<String>(), kept)
    }
}
