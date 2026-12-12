package uk.joestables.lifeos

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.datastore.preferences.core.Preferences
import androidx.glance.ColorFilter
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalContext
import androidx.glance.LocalSize
import androidx.glance.action.Action
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.lazy.LazyColumn
import androidx.glance.appwidget.lazy.items
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.currentState
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxHeight
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.unit.ColorProvider
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * The Today widget (WID-002, components.md#todaywidget, ADR-0064): today's
 * Home made small. At the top the date over "Today", opening Home, the
 * day's weather, and "+" opening Week with its "+" pressed; then Home's
 * sections, their rows Home's rows made small, the next one tinted and
 * counting down, a Task ticked from its ring; scrolling, fading at its
 * foot. Smaller, it leaves out what's done; at 2 × 2, each row is its title
 * and time. In LifeOS's font; dark or light with the phone.
 */
class TodayWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            // Read from the widget's state on every drawing, so a running
            // widget shows a change at once.
            currentState<Preferences>()[PlanStore.STAMP]
            val now = System.currentTimeMillis()
            val day = PlanStore.dayOf(now)
            Content(
                context,
                PlanStore.signedIn(context),
                PlanStore.sections(context, day),
                WeatherStore.of(context, day),
                now,
            )
        }
    }
}

/** Android's half-hourly update, and adding the widget: the phone's day fetched afresh too. */
class TodayWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = TodayWidget()

    override fun onUpdate(
        context: Context,
        appWidgetManager: android.appwidget.AppWidgetManager,
        appWidgetIds: IntArray,
    ) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        if (PlanStore.signedIn(context)) SyncWorker.now(context)
    }
}

private fun colour(id: Int) = ColorProvider(id)

/** Opens the app on a path, as a joestables.uk link does (AND-003 3). */
private fun open(context: Context, path: String): Action = actionStartActivity(
    Intent(Intent.ACTION_VIEW, Uri.parse("https://joestables.uk$path"))
        .setPackage(context.packageName)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
)

/** How the widget is drawn at its size (WID-002 8). */
private class Fit(width: Dp, height: Dp) {
    /** 2 × 2: the date and "+", each row its title and time. */
    val tiny = width < 200.dp
    /** 4 × 2 or less: what's done or gone left out. */
    val small = height < 170.dp
    /** In from the edges. */
    val pad = if (tiny) 12.dp else 14.dp
}

/** Rows are 6dp wider than the words each side, for the next one's tint (components.md#todaywidget). */
private val WIDER = 6.dp

@Composable
private fun Content(
    context: Context,
    signedIn: Boolean,
    sections: List<WidgetSection>,
    weather: WidgetWeather?,
    now: Long,
) {
    val size = LocalSize.current
    val fit = Fit(size.width, size.height)
    Box(
        modifier = GlanceModifier.fillMaxSize()
            .background(ImageProvider(R.drawable.widget_surface))
            .then(
                if (Build.VERSION.SDK_INT >= 31) {
                    GlanceModifier.cornerRadius(android.R.dimen.system_app_widget_background_radius)
                } else {
                    GlanceModifier
                },
            ),
    ) {
        if (!signedIn) SignedOut(context) else Column(
            modifier = GlanceModifier.fillMaxSize()
                .padding(start = fit.pad - WIDER, end = fit.pad - WIDER, top = fit.pad),
        ) {
            Top(context, fit, weather, now)
            Spacer(GlanceModifier.height(10.dp))
            val lines = lines(sections, fit, now)
            if (lines.isEmpty()) {
                Empty(GlanceModifier.fillMaxWidth().defaultWeight())
            } else {
                Box(modifier = GlanceModifier.fillMaxWidth().defaultWeight()) {
                    LazyColumn(modifier = GlanceModifier.fillMaxSize()) {
                        items(lines, itemId = { it.key.hashCode().toLong() }) { line ->
                            when (line) {
                                is Line.Heading -> Heading(line)
                                is Line.Item -> if (fit.tiny) TinyRow(context, line, size.width, fit) else ItemRow(context, line, size.width, fit, now)
                                is Line.Foot -> Spacer(GlanceModifier.height(fit.pad))
                            }
                        }
                    }
                    // The last row fading into the foot (WID-002 7).
                    Box(modifier = GlanceModifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
                        Image(
                            ImageProvider(R.drawable.widget_fade),
                            contentDescription = null,
                            modifier = GlanceModifier.fillMaxWidth().height(26.dp),
                            contentScale = ContentScale.FillBounds,
                        )
                    }
                }
            }
        }
    }
}

/** A line of the widget's list: a section's heading, a row, or the room at its foot. */
private sealed class Line(val key: String) {
    class Heading(val section: WidgetSection, val aside: String?, val first: Boolean) : Line("h:" + section.key)
    class Item(
        val row: WidgetRow,
        section: String,
        val next: WidgetNext?,
        /** A hairline above it: a row before it in its section, neither the next one. */
        val rule: Boolean,
    ) : Line("r:$section:${row.id}")
    object Foot : Line("foot")
}

/** Home's sections as the widget's lines; smaller, without what's done or gone, unless that's all there is. */
private fun lines(sections: List<WidgetSection>, fit: Fit, now: Long): List<Line> {
    val next = WidgetDay.next(sections, now)
    fun build(leaveOut: Boolean): List<Line> {
        val lines = mutableListOf<Line>()
        for (section in sections) {
            val rows = section.rows.filter { !leaveOut || !it.ticked(now) }
            if (rows.isEmpty()) continue
            lines += Line.Heading(section, WidgetDay.aside(section, now), lines.isEmpty())
            rows.forEachIndexed { i, row ->
                val isNext = next?.row === row
                val rule = i > 0 && !isNext && next?.row !== rows[i - 1]
                lines += Line.Item(row, section.key, if (isNext) next else null, rule)
            }
        }
        return lines
    }
    val lines = build(fit.small).ifEmpty { build(false) }
    return if (lines.isEmpty()) lines else lines + Line.Foot
}

/** The date over "Today", opening Home; the weather; and "+" (WID-002 1, 10). */
@Composable
private fun Top(context: Context, fit: Fit, weather: WidgetWeather?, now: Long) {
    Row(
        modifier = GlanceModifier.fillMaxWidth().padding(horizontal = WIDER),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(modifier = GlanceModifier.clickable(open(context, "/today"))) {
            Words(context, R.layout.widget_date, SimpleDateFormat(if (fit.tiny) "EEE d" else "EEE d MMM", Locale.UK).format(Date(now)))
            // "Today" is a picture, as the list's words are: as a TextView
            // under the date it drew nothing (0.2.0).
            WidgetText.Picture(
                WidgetText.draw(LocalContext.current, "Today", 20f, R.font.lifeos_sans_heavy, letterSpacing = -0.02f),
                "Today",
                R.color.lifeos_foreground,
            )
        }
        if (weather != null && !fit.tiny) {
            Spacer(GlanceModifier.width(12.dp))
            Image(
                ImageProvider(weather.sky),
                contentDescription = null,
                modifier = GlanceModifier.size(30.dp),
            )
            Spacer(GlanceModifier.width(6.dp))
            Column {
                Words(context, R.layout.widget_high, weather.high)
                Words(context, R.layout.widget_small, weather.low)
            }
        }
        Spacer(GlanceModifier.defaultWeight())
        // A 48dp place to press round the round ink "+": Week, its "+"
        // pressed for today (WID-002 10).
        val plus = if (fit.tiny) 32.dp else 36.dp
        Box(
            modifier = GlanceModifier.width(48.dp).height(44.dp).clickable(open(context, "/week?add=1")),
            contentAlignment = Alignment.CenterEnd,
        ) {
            Box(modifier = GlanceModifier.size(plus), contentAlignment = Alignment.Center) {
                Image(
                    ImageProvider(R.drawable.widget_dot),
                    contentDescription = null,
                    modifier = GlanceModifier.size(plus),
                    colorFilter = ColorFilter.tint(colour(R.color.lifeos_ink)),
                )
                Image(
                    ImageProvider(R.drawable.ic_plus),
                    contentDescription = "Add to today",
                    modifier = GlanceModifier.size(if (fit.tiny) 16.dp else 18.dp),
                    colorFilter = ColorFilter.tint(colour(R.color.lifeos_ink_foreground)),
                )
            }
        }
    }
}

/** What each of Home's sections is (home-sections.tsx): its title, icon and colour. */
private fun sectionOf(key: String): Triple<String, Int, String> = when (key) {
    "schedule" -> Triple("Schedule", R.drawable.ic_type_event, "blue")
    "tasks" -> Triple("Tasks", R.drawable.ic_type_task, "blue")
    "outfit" -> Triple("Outfit", R.drawable.ic_type_garment, "orange")
    "meals" -> Triple("Meals", R.drawable.ic_type_meal, "green")
    "workout" -> Triple("Workout", R.drawable.ic_type_exercise, "coral")
    else -> Triple(key, R.drawable.ic_stat_lifeos, "none")
}

/** A section's heading, as HomeSection's made small. */
@Composable
private fun Heading(line: Line.Heading) {
    val ink = LocalContext.current
    val (title, icon, c) = sectionOf(line.section.key)
    Row(
        modifier = GlanceModifier.fillMaxWidth()
            .padding(start = WIDER, end = WIDER, top = if (line.first) 0.dp else 10.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Image(
            ImageProvider(icon),
            contentDescription = null,
            modifier = GlanceModifier.size(14.dp),
            colorFilter = ColorFilter.tint(colour(typeText(c))),
        )
        Spacer(GlanceModifier.width(8.dp))
        WidgetText.Picture(WidgetText.draw(ink, title, 13f, R.font.lifeos_sans_bold), title, R.color.lifeos_foreground)
        Spacer(GlanceModifier.defaultWeight())
        line.aside?.let {
            WidgetText.Picture(
                WidgetText.draw(ink, it, 12f, R.font.lifeos_sans_semibold, maxWidthDp = 160f),
                it,
                R.color.lifeos_muted_foreground,
            )
        }
    }
}

/** A hairline between a section's rows. */
@Composable
private fun Rule() {
    Box(modifier = GlanceModifier.fillMaxWidth().padding(horizontal = WIDER)) {
        Spacer(GlanceModifier.fillMaxWidth().height(1.dp).background(colour(R.color.lifeos_border)))
    }
}

/** A row tinted with its Type's tint when it is the next one (TDY-002 2). */
@Composable
private fun Tinted(line: Line.Item, height: Dp, content: @Composable () -> Unit) {
    Column(modifier = GlanceModifier.fillMaxWidth()) {
        if (line.rule) Rule()
        Box(modifier = GlanceModifier.fillMaxWidth().height(height)) {
            if (line.next != null) {
                Image(
                    ImageProvider(nextShape(line.row.colour)),
                    contentDescription = null,
                    modifier = GlanceModifier.fillMaxSize(),
                    contentScale = ContentScale.FillBounds,
                )
            }
            content()
        }
    }
}

/**
 * A row, ItemRow made small (WID-002 3): its lead, its title and its one
 * detail line, the next one's pill at the end; tapping it opens its Item.
 */
@Composable
private fun ItemRow(context: Context, line: Line.Item, width: Dp, fit: Fit, now: Long) {
    val ink = LocalContext.current
    val row = line.row
    val ticked = row.ticked(now)
    val pill = line.next?.let { WidgetText.draw(ink, WidgetDay.until(it.at, now), 11f, R.font.lifeos_sans_bold) }
    // What the words may take: the widget less its padding, the lead and the pill.
    val room = width.value - 2 * fit.pad.value - 40f - 3f - (pill?.let { it.widthDp + 16f + 8f } ?: 0f)
    val title = WidgetText.draw(
        ink,
        row.title,
        15f,
        R.font.lifeos_sans_semibold,
        maxWidthDp = room,
        struck = row.done && row.lead == "ring",
    )
    Tinted(line, 48.dp) {
        Row(
            modifier = GlanceModifier.fillMaxSize().padding(horizontal = WIDER)
                .clickable(open(context, row.open)),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Lead(context, row, ticked)
            Spacer(GlanceModifier.width(3.dp))
            Column(modifier = GlanceModifier.defaultWeight()) {
                WidgetText.Picture(
                    title,
                    row.title,
                    if (ticked) R.color.lifeos_muted_foreground else R.color.lifeos_foreground,
                )
                if (row.detail.isNotEmpty()) {
                    Spacer(GlanceModifier.height(2.dp))
                    Detail(row.detail, room)
                }
            }
            if (pill != null && line.next != null) {
                Spacer(GlanceModifier.width(8.dp))
                Box(modifier = GlanceModifier.height(22.dp), contentAlignment = Alignment.Center) {
                    Image(
                        ImageProvider(nextShape(row.colour)),
                        contentDescription = null,
                        modifier = GlanceModifier.fillMaxSize(),
                        contentScale = ContentScale.FillBounds,
                    )
                    Row(
                        modifier = GlanceModifier.fillMaxHeight().padding(horizontal = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        WidgetText.Picture(pill, WidgetDay.until(line.next.at, now), typeText(row.colour))
                    }
                }
            }
        }
    }
}

/** A row at 2 × 2: its title and time (WID-002 8). */
@Composable
private fun TinyRow(context: Context, line: Line.Item, width: Dp, fit: Fit) {
    val ink = LocalContext.current
    val row = line.row
    val time = row.time?.let { WidgetText.draw(ink, it, 12f, R.font.lifeos_sans_regular) }
    val room = width.value - 2 * fit.pad.value - (time?.let { it.widthDp + 8f } ?: 0f)
    val title = WidgetText.draw(ink, row.title, 13f, R.font.lifeos_sans_semibold, maxWidthDp = room, struck = row.done && row.lead == "ring")
    Tinted(line, 32.dp) {
        Row(
            modifier = GlanceModifier.fillMaxSize().padding(horizontal = WIDER)
                .clickable(open(context, row.open)),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(modifier = GlanceModifier.defaultWeight()) {
                WidgetText.Picture(title, typeName(row.type) + ": " + row.title, R.color.lifeos_foreground)
            }
            if (time != null) {
                Spacer(GlanceModifier.width(8.dp))
                WidgetText.Picture(time, row.time ?: "", if (line.next != null) typeText(row.colour) else R.color.lifeos_muted_foreground)
            }
        }
    }
}

/**
 * The row's lead, in a place 8dp wider and taller than it for the done
 * tick on its corner: its Type's tile, a Task's ring (pressed, ticked or
 * unticked, WID-002 6) or its photo.
 */
@Composable
private fun Lead(context: Context, row: WidgetRow, ticked: Boolean) {
    val ring = row.lead == "ring"
    Box(
        modifier = GlanceModifier.width(40.dp).height(48.dp).then(
            if (ring) {
                GlanceModifier.clickable(
                    actionRunCallback<TickAction>(actionParametersOf(TickAction.ITEM to row.id, TickAction.DONE to !row.done)),
                )
            } else {
                GlanceModifier
            },
        ),
    ) {
        Box(modifier = GlanceModifier.fillMaxSize(), contentAlignment = Alignment.CenterStart) {
            when {
                ring -> Ring(row)
                row.lead == "photo" && row.photo != null ->
                    PhotoStore.bitmap(context, row.photo, ticked)?.let {
                        Image(
                            ImageProvider(it),
                            contentDescription = typeName(row.type),
                            modifier = GlanceModifier.size(32.dp),
                            contentScale = ContentScale.Crop,
                        )
                    } ?: Tile(row, ticked)
                else -> Tile(row, ticked)
            }
        }
        if (ticked && !ring) {
            Box(modifier = GlanceModifier.fillMaxSize(), contentAlignment = Alignment.BottomEnd) {
                Done()
            }
        }
    }
}

/** The Type's 32dp tile, faded on a done row. */
@Composable
private fun Tile(row: WidgetRow, faded: Boolean) {
    Box(modifier = GlanceModifier.size(32.dp), contentAlignment = Alignment.Center) {
        Image(
            ImageProvider(tileShape(row.colour, faded)),
            contentDescription = null,
            modifier = GlanceModifier.size(32.dp),
            contentScale = ContentScale.FillBounds,
        )
        Image(
            ImageProvider(typeIcon(row.type)),
            contentDescription = typeName(row.type),
            modifier = GlanceModifier.size(16.dp),
            colorFilter = ColorFilter.tint(colour(if (faded) typeTextFaded(row.colour) else typeText(row.colour))),
        )
    }
}

/** A Task's 20dp ring in its Type's text colour, red when overdue; ticked, filled, its tick in ink-foreground. */
@Composable
private fun Ring(row: WidgetRow) {
    Box(modifier = GlanceModifier.size(32.dp), contentAlignment = Alignment.Center) {
        if (row.done) {
            Image(
                ImageProvider(R.drawable.widget_dot),
                contentDescription = null,
                modifier = GlanceModifier.size(20.dp),
                colorFilter = ColorFilter.tint(colour(typeText(row.colour))),
            )
            Image(
                ImageProvider(R.drawable.ic_check),
                contentDescription = "Untick",
                modifier = GlanceModifier.size(12.dp),
                colorFilter = ColorFilter.tint(colour(R.color.lifeos_ink_foreground)),
            )
        } else {
            Image(
                ImageProvider(R.drawable.widget_ring),
                contentDescription = "Tick",
                modifier = GlanceModifier.size(20.dp),
                colorFilter = ColorFilter.tint(colour(if (row.late) R.color.lifeos_destructive else typeText(row.colour))),
            )
        }
    }
}

/** Home's done tick: 20dp, green, ringed by the surface, on the lead's lower right corner. */
@Composable
private fun Done() {
    Box(modifier = GlanceModifier.size(24.dp), contentAlignment = Alignment.Center) {
        Image(ImageProvider(R.drawable.widget_done_ring), contentDescription = null, modifier = GlanceModifier.size(24.dp))
        Image(
            ImageProvider(R.drawable.widget_dot),
            contentDescription = null,
            modifier = GlanceModifier.size(20.dp),
            colorFilter = ColorFilter.tint(colour(R.color.lifeos_success)),
        )
        Image(
            ImageProvider(R.drawable.ic_check_done),
            contentDescription = "Done",
            modifier = GlanceModifier.size(12.dp),
            colorFilter = ColorFilter.tint(colour(R.color.lifeos_background)),
        )
    }
}

/**
 * The row's one detail line, as Home's: its bits a "·" apart, a Reminder's
 * Alerts each with a bell or an alarm clock, a garment's colour a dot,
 * overdue in red; cut to the room it has.
 */
@Composable
private fun Detail(bits: List<WidgetBit>, roomDp: Float) {
    val ink = LocalContext.current
    var room = roomDp
    Row(verticalAlignment = Alignment.CenterVertically) {
        for ((i, bit) in bits.withIndex()) {
            if (room < 24f) break
            val tint = if (bit.red) R.color.lifeos_destructive else R.color.lifeos_muted_foreground
            if (i > 0) {
                val dot = WidgetText.draw(ink, "·", 12f, R.font.lifeos_sans_regular)
                Spacer(GlanceModifier.width(4.dp))
                WidgetText.Picture(dot, "", R.color.lifeos_muted_foreground)
                Spacer(GlanceModifier.width(4.dp))
                room -= dot.widthDp + 8f
            }
            if (bit.icon != null) {
                Image(
                    ImageProvider(if (bit.icon == "alarm") R.drawable.ic_alarm_clock else R.drawable.ic_bell),
                    contentDescription = if (bit.icon == "alarm") "Alarm" else "Notification",
                    modifier = GlanceModifier.size(12.dp),
                    colorFilter = ColorFilter.tint(colour(tint)),
                )
                Spacer(GlanceModifier.width(3.dp))
                room -= 15f
            }
            val swatch = bit.swatch?.let { runCatching { android.graphics.Color.parseColor(it) }.getOrNull() }
            if (swatch != null) {
                // A garment's colour is data, not a token (ADR-0067).
                Image(
                    ImageProvider(R.drawable.widget_dot),
                    contentDescription = null,
                    modifier = GlanceModifier.size(8.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(Color(swatch))),
                )
                Spacer(GlanceModifier.width(4.dp))
                room -= 12f
            }
            val words = WidgetText.draw(ink, bit.text, 12f, R.font.lifeos_sans_regular, maxWidthDp = room)
            WidgetText.Picture(words, bit.text, tint)
            room -= words.widthDp
        }
    }
}

/** Nothing today (WID-002 9). */
@Composable
private fun Empty(modifier: GlanceModifier) {
    val context = LocalContext.current
    Column(
        modifier = modifier.padding(bottom = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Image(
            ImageProvider(R.drawable.ic_house),
            contentDescription = null,
            modifier = GlanceModifier.size(22.dp),
            colorFilter = ColorFilter.tint(colour(R.color.lifeos_muted_foreground)),
        )
        Spacer(GlanceModifier.height(8.dp))
        Words(context, R.layout.widget_empty, "Nothing today")
        Spacer(GlanceModifier.height(2.dp))
        Words(context, R.layout.widget_small, "Tap + to add something")
    }
}

@Composable
private fun SignedOut(context: Context) {
    Column(
        modifier = GlanceModifier.fillMaxSize().clickable(open(context, "/")),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Image(
            ImageProvider(R.drawable.ic_stat_lifeos),
            contentDescription = null,
            modifier = GlanceModifier.size(32.dp),
            colorFilter = ColorFilter.tint(colour(R.color.lifeos_foreground)),
        )
        Spacer(GlanceModifier.height(8.dp))
        Words(context, R.layout.widget_empty, "Sign in to LifeOS")
    }
}

/**
 * Words in LifeOS's font (tokens.md): Glance draws text only in the phone's
 * fonts, so the widget's text outside its list is a TextView of its own
 * layout (res/layout/widget_*.xml), carrying the font, size and colour.
 */
@Composable
private fun Words(context: Context, layout: Int, text: CharSequence) {
    val views = RemoteViews(context.packageName, layout)
    views.setTextViewText(R.id.text, text)
    AndroidRemoteViews(views)
}

/** The Type's text colour (tokens.md's t-*-text). */
private fun typeText(colour: String): Int = when (colour) {
    "blue" -> R.color.lifeos_t_blue_text
    "yellow" -> R.color.lifeos_t_yellow_text
    "coral" -> R.color.lifeos_t_coral_text
    "green" -> R.color.lifeos_t_green_text
    "orange" -> R.color.lifeos_t_orange_text
    "purple" -> R.color.lifeos_t_purple_text
    else -> R.color.lifeos_muted_foreground
}

/** The Type's text colour on a done row's faded tile. */
private fun typeTextFaded(colour: String): Int = when (colour) {
    "blue" -> R.color.lifeos_t_blue_text_faded
    "yellow" -> R.color.lifeos_t_yellow_text_faded
    "coral" -> R.color.lifeos_t_coral_text_faded
    "green" -> R.color.lifeos_t_green_text_faded
    "orange" -> R.color.lifeos_t_orange_text_faded
    "purple" -> R.color.lifeos_t_purple_text_faded
    else -> R.color.lifeos_muted_foreground_faded
}

/** The TypeTile's tint, as a shape with its corners (a translucent colour can't tint a shape on every Android). */
private fun tileShape(colour: String, faded: Boolean): Int = when (colour) {
    "blue" -> if (faded) R.drawable.widget_tile_blue_faded else R.drawable.widget_tile_blue
    "yellow" -> if (faded) R.drawable.widget_tile_yellow_faded else R.drawable.widget_tile_yellow
    "coral" -> if (faded) R.drawable.widget_tile_coral_faded else R.drawable.widget_tile_coral
    "green" -> if (faded) R.drawable.widget_tile_green_faded else R.drawable.widget_tile_green
    "orange" -> if (faded) R.drawable.widget_tile_orange_faded else R.drawable.widget_tile_orange
    "purple" -> if (faded) R.drawable.widget_tile_purple_faded else R.drawable.widget_tile_purple
    else -> if (faded) R.drawable.widget_tile_none_faded else R.drawable.widget_tile_none
}

/** The next row's tint, and its pill's. */
private fun nextShape(colour: String): Int = when (colour) {
    "blue" -> R.drawable.widget_next_blue
    "yellow" -> R.drawable.widget_next_yellow
    "coral" -> R.drawable.widget_next_coral
    "green" -> R.drawable.widget_next_green
    "orange" -> R.drawable.widget_next_orange
    "purple" -> R.drawable.widget_next_purple
    else -> R.drawable.widget_tile_none
}

/** The Type's icon, as colours.ts's TYPE_ICONS (scripts/android-type-icons.mjs). */
fun typeIcon(type: String): Int = when (type) {
    "thought" -> R.drawable.ic_type_thought
    "note" -> R.drawable.ic_type_note
    "list" -> R.drawable.ic_type_list
    "task" -> R.drawable.ic_type_task
    "event" -> R.drawable.ic_type_event
    "reminder" -> R.drawable.ic_type_reminder
    "recipe", "variation" -> R.drawable.ic_type_recipe
    "meal" -> R.drawable.ic_type_meal
    "shopping_list" -> R.drawable.ic_type_shopping_list
    "exercise", "workout" -> R.drawable.ic_type_exercise
    "workout_template" -> R.drawable.ic_type_workout_template
    "garment", "outfit", "outfit_worn" -> R.drawable.ic_type_garment
    else -> R.drawable.ic_stat_lifeos
}

/** The Type's name, read out by TalkBack in the icon's place. */
private fun typeName(type: String): String = when (type) {
    "thought" -> "Thought"
    "note" -> "Note"
    "list" -> "List"
    "task" -> "Task"
    "event" -> "Event"
    "reminder" -> "Reminder"
    "recipe", "variation" -> "Recipe"
    "meal" -> "Meal"
    "shopping_list" -> "Shopping list"
    "exercise", "workout" -> "Workout"
    "workout_template" -> "Workout template"
    "garment" -> "Garment"
    "outfit", "outfit_worn" -> "Outfit"
    else -> "Item"
}
