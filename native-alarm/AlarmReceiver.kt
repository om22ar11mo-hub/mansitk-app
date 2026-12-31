package com.mansitk.app.alarm

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/** لما المنبه يضرب: بنحاول نفتح شاشة المسألة فوق القفل، ولو مش ممكن بنبعت إشعار بصوت. */
class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent?) {
    val label = AlarmScheduler.label(ctx)
    val full = Intent(ctx, AlarmActivity::class.java)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      .putExtra("label", label)

    var opened = false
    try {
      ctx.startActivity(full)
      opened = true
    } catch (_: Exception) {
    }

    notifyFallback(ctx, label)
    if (opened) { /* الشاشة نفسها هي التجربة الأساسية */ }
  }

  private fun notifyFallback(ctx: Context, label: String) {
    val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val ch = NotificationChannel("mansitk_alarm", "منبه المسألة", NotificationManager.IMPORTANCE_HIGH)
      ch.setBypassDnd(true)
      nm.createNotificationChannel(ch)
    }
    val open = PendingIntent.getActivity(
      ctx, 4244, Intent(ctx, AlarmActivity::class.java).putExtra("label", label),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    val n = NotificationCompat.Builder(ctx, "mansitk_alarm")
      .setContentTitle(label)
      .setContentText("اصحى وحل ٣ مسائل")
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setAutoCancel(true)
      .setContentIntent(open)
      .addAction(0, "افتح وحل", open)
      .build()
    try {
      NotificationManagerCompat.from(ctx).notify(4245, n)
    } catch (_: SecurityException) {
    }
  }
}
