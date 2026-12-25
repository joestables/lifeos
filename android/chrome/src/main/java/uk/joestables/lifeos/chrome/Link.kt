package uk.joestables.lifeos.chrome

/**
 * What the app and `public/link-test.html` say to each other: a word, then
 * its parts, a `|` between each.
 */
object Link {
    /** The app's first message, which gives the page its way to answer. */
    fun hello(app: String, chrome: String, android: String, kept: String?): String =
        listOf("hello", app, chrome, android, kept.orEmpty()).joinToString("|")

    /**
     * What the app answers: a `ping|id|anything` with how much arrived, and
     * a `keep|id|words` once they are kept on the phone, as a widget's day
     * would be. Null for anything else.
     */
    fun answer(message: String, keep: (String) -> Unit): String? {
        val (word, id, rest) = message.split("|", limit = 3).takeIf { it.size == 3 } ?: return null
        return when (word) {
            "ping" -> "pong|$id|${rest.length}"
            "keep" -> {
                keep(rest)
                "kept|$id|${rest.length}"
            }
            else -> null
        }
    }
}
