package com.mansitk.app.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build

/** جدولة منبه المسألة بـAlarmManager.setAlarmClock — أدق نوع في أندرويد. */
object AlarmScheduler {
  const val PREFS = "mansitk_alarm"
  const val KEY_AT = "alarm_at"
  const val KEY_LABEL = "alarm_label"

  fun schedule(ctx: Context, atMillis: Long, label: String) {
    val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    prefs.edit().putLong(KEY_AT, atMillis).putString(KEY_LABEL, label).apply()

    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val pi = pending(ctx)
    val info = AlarmManager.AlarmClockInfo(atMillis, showIntent(ctx))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
      am.setAlarmClock(info, pi)
    } else {
      am.setExact(AlarmManager.RTC_WAKEUP, atMillis, pi)
    }
  }

  fun cancel(ctx: Context) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    am.cancel(pending(ctx))
    ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply()
  }

  fun nextAt(ctx: Context): Long = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong(KEY_AT, 0L)
  fun label(ctx: Context): String = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_LABEL, "منبه المسألة") ?: "منبه المسألة"

  private fun pending(ctx: Context): PendingIntent {
    val i = Intent(ctx, AlarmReceiver::class.java).setAction("com.mansitk.app.alarm.RING")
    var flags = PendingIntent.FLAG_UPDATE_CURRENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags = flags or PendingIntent.FLAG_IMMUTABLE
    return PendingIntent.getBroadcast(ctx, 4242, i, flags)
  }

  private fun showIntent(ctx: Context): PendingIntent {
    val i = Intent(ctx, AlarmActivity::class.java)
    var flags = PendingIntent.FLAG_UPDATE_CURRENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags = flags or PendingIntent.FLAG_IMMUTABLE
    return PendingIntent.getActivity(ctx, 4243, i, flags)
  }
}
