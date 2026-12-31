package com.mansitk.app.alarm

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

/** واجهة JS للمنبه: جدولة وإلغاء. */
class AlarmModule(ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "MansitkAlarm"

  @ReactMethod
  fun schedule(atMillis: Double, label: String, promise: Promise) {
    try {
      AlarmScheduler.schedule(reactApplicationContext, atMillis.toLong(), label)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("schedule_failed", e)
    }
  }

  @ReactMethod
  fun cancel(promise: Promise) {
    try {
      AlarmScheduler.cancel(reactApplicationContext)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("cancel_failed", e)
    }
  }

  @ReactMethod
  fun next(promise: Promise) {
    promise.resolve(AlarmScheduler.nextAt(reactApplicationContext).toDouble())
  }
}
