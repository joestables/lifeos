package uk.joestables.lifeos.watch

/** What the trial's results say. */
object Words {
    /** "1.2 s". */
    fun seconds(millis: Long): String {
        val tenths = (millis + 50) / 100
        return "${tenths / 10}.${tenths % 10} s"
    }

    /** What carries the watch's connection. */
    fun via(phone: Boolean, wifi: Boolean, mobile: Boolean): String = when {
        wifi -> "by Wi-Fi"
        phone -> "through the phone"
        mobile -> "by mobile data"
        else -> "some other way"
    }

    /** Each try at reaching LifeOS, null for one that failed. */
    fun reached(via: String, tries: List<Long?>): String {
        val took = tries.filterNotNull()
        if (took.isEmpty()) return "Connected $via, but couldn't reach LifeOS"
        val failed = tries.size - took.size
        return "Reached LifeOS $via in " + took.joinToString(", ") { seconds(it) } +
            if (failed > 0) "; $failed failed" else ""
    }

    /** Android's SpeechRecognizer codes, in words. */
    fun speechError(code: Int): String = when (code) {
        1, 2 -> "It needs a connection"
        6, 7 -> "It heard nothing"
        9 -> "The microphone isn't allowed"
        12, 13 -> "English isn't on this watch"
        else -> "It didn't work (code $code)"
    }
}
