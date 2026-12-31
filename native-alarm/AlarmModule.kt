package com.mansitk.app.alarm

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

/** واجهة JS للمنبهات: جدولة وقت محدد، أو منبه يومي على معاد الصلاة، وإلغاء. */
class AlarmModule(ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "MansitkAlarm"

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
