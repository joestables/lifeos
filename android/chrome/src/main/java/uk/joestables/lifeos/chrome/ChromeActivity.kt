package uk.joestables.lifeos.chrome

import android.app.Activity
import android.content.ComponentName
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsCallback
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent
import androidx.browser.customtabs.CustomTabsService
import androidx.browser.customtabs.CustomTabsServiceConnection
import androidx.browser.customtabs.CustomTabsSession
import androidx.browser.trusted.TrustedWebActivityIntentBuilder

/**
 * The trial (ADR-0076): opens LifeOS full screen in Chrome, as a Trusted Web
 * Activity. It stays beneath Chrome's screen while LifeOS is open, holding
 * the connection, and goes when that is closed.
 */
open class ChromeActivity : Activity() {
    protected open val page: Uri = Uri.parse("$SITE/")

    private var connection: CustomTabsServiceConnection? = null
    protected var session: CustomTabsSession? = null
        private set

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Made again only because Android ended it beneath Chrome: come back
        // to, it goes, rather than opening LifeOS a second time.
        if (savedInstanceState != null) finish() else connect()
    }

    /** Back from Chrome's screen: there is nothing here to see. */
    override fun onRestart() {
        super.onRestart()
        finish()
    }

    private fun connect() {
        val chrome = CustomTabsClient.getPackageName(this, listOf(CHROME), true)
        val connecting = object : CustomTabsServiceConnection() {
            override fun onCustomTabsServiceConnected(name: ComponentName, client: CustomTabsClient) {
                // Connected again after Chrome restarted: LifeOS is already open.
                if (session != null) return
                client.warmup(0)
                val made = client.newSession(callback) ?: return fail("Chrome didn't answer")
                session = made
                onSession(made)
                open(made)
            }

            override fun onServiceDisconnected(name: ComponentName) {}
        }
        connection = connecting
        if (chrome == null || !CustomTabsClient.bindCustomTabsService(this, chrome, connecting)) {
            fail("This trial needs Chrome")
        }
    }

    private fun open(session: CustomTabsSession) {
        fun bars(colour: Int) = CustomTabColorSchemeParams.Builder()
            .setToolbarColor(getColor(colour))
            .setNavigationBarColor(getColor(colour))
            .build()
        TrustedWebActivityIntentBuilder(page)
            .setColorScheme(CustomTabsIntent.COLOR_SCHEME_SYSTEM)
            .setColorSchemeParams(CustomTabsIntent.COLOR_SCHEME_LIGHT, bars(R.color.lifeos_background_light))
            .setColorSchemeParams(CustomTabsIntent.COLOR_SCHEME_DARK, bars(R.color.lifeos_background_dark))
            .build(session)
            .launchTrustedWebActivity(this)
    }

    private fun fail(why: String) {
        Toast.makeText(this, why, Toast.LENGTH_LONG).show()
        finish()
    }

    protected open val callback = CustomTabsCallback()

    /** Connected to Chrome, before the page is opened. */
    protected open fun onSession(session: CustomTabsSession) {}

    /** Chrome's version, for the results. */
    protected fun chromeVersion(): String = runCatching {
        packageManager.getPackageInfo(CHROME, 0).versionName
    }.getOrNull() ?: "?"

    override fun onDestroy() {
        connection?.let { runCatching { unbindService(it) } }
        super.onDestroy()
    }

    companion object {
        const val SITE = "https://joestables.uk"
        private const val CHROME = "com.android.chrome"
    }
}

/**
 * Tries the link between a page in Chrome and the app: the page's
 * `/link-test.html` measures it and shows what it found. The app speaks
 * first, once Chrome has checked the two belong together.
 */
class LinkTestActivity : ChromeActivity() {
    override val page: Uri = Uri.parse("$SITE/link-test.html")

    private val kept by lazy { getSharedPreferences("trial", MODE_PRIVATE) }

    override fun onSession(session: CustomTabsSession) {
        session.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, Uri.parse(SITE), null)
    }

    override val callback = object : CustomTabsCallback() {
        override fun onRelationshipValidationResult(relation: Int, origin: Uri, result: Boolean, extras: Bundle?) {
            if (!result) {
                Toast.makeText(this@LinkTestActivity, "Chrome hasn't matched the app to the site", Toast.LENGTH_LONG).show()
            }
        }

        override fun onNavigationEvent(event: Int, extras: Bundle?) {
            if (event != NAVIGATION_FINISHED) return
            val site = Uri.parse(SITE)
            session?.requestPostMessageChannel(site, site, Bundle())
        }

        override fun onMessageChannelReady(extras: Bundle?) {
            val hello = Link.hello(
                app = BuildConfig.VERSION_NAME,
                chrome = chromeVersion(),
                android = Build.VERSION.RELEASE,
                kept = kept.getString(KEPT, null),
            )
            session?.postMessage(hello, null)
        }

        override fun onPostMessage(message: String, extras: Bundle?) {
            val answer = Link.answer(message) { kept.edit().putString(KEPT, it).apply() } ?: return
            session?.postMessage(answer, null)
        }
    }

    private companion object {
        const val KEPT = "kept"
    }
}
