package com.mansitk.app.alarm

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

/** واجهة JS للمنبهات: جدولة وقت محدد، أو منبه يومي على معاد الصلاة، وإلغاء. */
class AlarmModule(ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "MansitkAlarm"

  private var preview: MediaPlayer? = null

  /** تجربة صوت المنبه: يشغّل نفس نغمة المنبه الحقيقية (USAGE_ALARM) عشان الطالب يسمعها قبل ما يفعّلها. */
  @ReactMethod
  fun playAlarm(seconds: Double, promise: Promise) {
    try {
      stopPreview()
      val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
      val ctx = reactApplicationContext
      preview = MediaPlayer().apply {
        setDataSource(ctx, uri)
        setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        )
        isLooping = false
        prepare()
        start()
      }
      val ms = (if (seconds > 0) seconds else 4.0).toLong() * 1000L
      android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({ stopPreview() }, ms)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("play_failed", e)
    }
  }

  @ReactMethod
  fun stopAlarm(promise: Promise) {
    try {
      stopPreview()
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("stop_failed", e)
    }
  }

  private fun stopPreview() {
    try {
      preview?.let { if (it.isPlaying) it.stop(); it.release() }
    } catch (_: Exception) {
    }
    preview = null
  }

  override fun invalidate() {
    stopPreview()
    super.invalidate()
  }

  @ReactMethod
  fun scheduleAt(id: String, atMillis: Double, label: String, promise: Promise) {
    try {
      AlarmScheduler.scheduleAt(reactApplicationContext, id, atMillis.toLong(), label)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("schedule_failed", e)
    }
  }

  @ReactMethod
  fun scheduleDaily(id: String, hour: Double, minute: Double, label: String, promise: Promise) {
    try {
      AlarmScheduler.scheduleDaily(reactApplicationContext, id, hour.toInt(), minute.toInt(), label)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("schedule_failed", e)
    }
  }

  @ReactMethod
  fun cancel(id: String, promise: Promise) {
    try {
      AlarmScheduler.cancel(reactApplicationContext, id)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("cancel_failed", e)
    }
  }

  @ReactMethod
  fun cancelAll(promise: Promise) {
    try {
      AlarmScheduler.cancelAll(reactApplicationContext)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("cancel_failed", e)
    }
  }

  @ReactMethod
  fun next(id: String, promise: Promise) {
    promise.resolve(AlarmScheduler.nextAt(reactApplicationContext, id).toDouble())
  }

  @ReactMethod
  fun label(id: String, promise: Promise) {
    promise.resolve(AlarmScheduler.label(reactApplicationContext, id))
  }
}
