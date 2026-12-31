package com.mansitk.app.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar

/**
 * جدولة منبهات المسألة بـAlarmManager.setAlarmClock — أدق نوع في أندرويد.
 * كل منبه ليه معرّف (manual / fajr / dhuhr / asr / maghrib / isha)، وكل واحد بيترن لوحده.
 * المنبه اليومي (منبه الصلاة) بيتعاد جدولته على نفس الساعة والدقيقة كل يوم، فبيتعامل مع التوقيت الصيفي صح.
 */
object AlarmScheduler {
  const val PREFS = "mansitk_alarm"

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun scheduleAt(ctx: Context, id: String, atMillis: Long, label: String) {
    prefs(ctx).edit()
      .putLong("at_$id", atMillis)
      .putString("label_$id", label)
      .remove("daily_$id")
      .putStringSet("ids", ids(ctx) + id)
      .apply()
    arm(ctx, id, atMillis, label)
  }

  /** منبه يومي على الساعة والدقيقة دي بتوقيت الجهاز. */
  fun scheduleDaily(ctx: Context, id: String, hour: Int, minute: Int, label: String) {
    val at = nextOccurrence(hour, minute)
    prefs(ctx).edit()
      .putLong("at_$id", at)
      .putString("label_$id", label)
      .putString("daily_$id", "$hour:$minute")
      .putStringSet("ids", ids(ctx) + id)
      .apply()
    arm(ctx, id, at, label)
  }

  /** بعد ما المنبه يضرب: لو يومي، بيترجع لليوم اللي بعده على نفس الساعة. */
  fun rearmIfDaily(ctx: Context, id: String) {
    val daily = prefs(ctx).getString("daily_$id", null) ?: return
    val parts = daily.split(":")
    val h = parts.getOrNull(0)?.toIntOrNull() ?: return
    val m = parts.getOrNull(1)?.toIntOrNull() ?: return
    val at = nextOccurrence(h, m)
    prefs(ctx).edit().putLong("at_$id", at).apply()
    arm(ctx, id, at, label(ctx, id))
  }

  private fun nextOccurrence(hour: Int, minute: Int): Long {
    val cal = Calendar.getInstance()
    cal.set(Calendar.HOUR_OF_DAY, hour)
    cal.set(Calendar.MINUTE, minute)
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    if (cal.timeInMillis <= System.currentTimeMillis() + 1500L) {
      cal.add(Calendar.DAY_OF_YEAR, 1)
      cal.set(Calendar.HOUR_OF_DAY, hour)
      cal.set(Calendar.MINUTE, minute)
    }
    return cal.timeInMillis
  }

  private fun arm(ctx: Context, id: String, atMillis: Long, label: String) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val pi = pending(ctx, id)
    val info = AlarmManager.AlarmClockInfo(atMillis, showIntent(ctx, id, label))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
      am.setAlarmClock(info, pi)
    } else {
      am.setExact(AlarmManager.RTC_WAKEUP, atMillis, pi)
    }
  }

  fun cancel(ctx: Context, id: String) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    am.cancel(pending(ctx, id))
    prefs(ctx).edit()
      .remove("at_$id").remove("label_$id").remove("daily_$id")
      .putStringSet("ids", ids(ctx) - id)
      .apply()
  }

  fun cancelAll(ctx: Context) {
    for (id in ids(ctx)) {
      val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      am.cancel(pending(ctx, id))
    }
    prefs(ctx).edit().clear().apply()
  }

  fun ids(ctx: Context): Set<String> = prefs(ctx).getStringSet("ids", emptySet()) ?: emptySet()

  fun nextAt(ctx: Context, id: String): Long = prefs(ctx).getLong("at_$id", 0L)
  fun label(ctx: Context, id: String): String = prefs(ctx).getString("label_$id", "منبه المسألة") ?: "منبه المسألة"
  fun isDaily(ctx: Context, id: String): Boolean = prefs(ctx).getString("daily_$id", null) != null

  private fun pending(ctx: Context, id: String): PendingIntent {
    val i = Intent(ctx, AlarmReceiver::class.java)
      .setAction("com.mansitk.app.alarm.RING.$id")
      .putExtra("id", id)
    var flags = PendingIntent.FLAG_UPDATE_CURRENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags = flags or PendingIntent.FLAG_IMMUTABLE
    return PendingIntent.getBroadcast(ctx, 4242 + id.hashCode(), i, flags)
  }

  private fun showIntent(ctx: Context, id: String, label: String): PendingIntent {
    val i = Intent(ctx, AlarmActivity::class.java).putExtra("id", id).putExtra("label", label)
    var flags = PendingIntent.FLAG_UPDATE_CURRENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags = flags or PendingIntent.FLAG_IMMUTABLE
    return PendingIntent.getActivity(ctx, 4243 + id.hashCode(), i, flags)
  }
}
