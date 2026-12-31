package com.mansitk.app.alarm

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Bundle
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.random.Random

/**
 * شاشة منبه المسألة: بتفتح فوق شاشة القفل، بترن، ومبتقفلش غير لما تحل ٣ مسائل صح.
 * كل حاجة مكتوبة بالكود (مفيش XML) عشان تتحمل prebuild من غير ملفات زيادة.
 */
class AlarmActivity : Activity() {
  private var player: MediaPlayer? = null
  private var solved = 0
  private var answer = 0
  private lateinit var question: TextView
  private lateinit var input: EditText
  private lateinit var counter: TextView
  private lateinit var message: TextView

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    } else {
      @Suppress("DEPRECATION")
      window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
    }
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) km.requestDismissKeyguard(this, null)

    val label = intent.getStringExtra("label") ?: "منبه المسألة"
    buildUi(label)
    startRing()
    nextProblem()
  }

  private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

  private fun buildUi(label: String) {
    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(24), dp(48), dp(24), dp(48))
      setBackgroundColor(Color.parseColor("#0E312E"))
    }

    root.addView(TextView(this).apply {
      text = label
      setTextColor(Color.parseColor("#F6ECDC"))
      textSize = 20f
      gravity = Gravity.CENTER
      setTypeface(typeface, Typeface.BOLD)
    })

    counter = TextView(this).apply {
      setTextColor(Color.parseColor("#E08A5A"))
      textSize = 14f
      gravity = Gravity.CENTER
      setPadding(0, dp(8), 0, dp(24))
    }
    root.addView(counter)

    question = TextView(this).apply {
      setTextColor(Color.parseColor("#F6ECDC"))
      textSize = 44f
      gravity = Gravity.CENTER
      setTypeface(typeface, Typeface.BOLD)
    }
    root.addView(question)

    input = EditText(this).apply {
      inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_SIGNED
      setTextColor(Color.parseColor("#2A2018"))
      setBackgroundColor(Color.parseColor("#F6ECDC"))
      textSize = 24f
      gravity = Gravity.CENTER
      setPadding(dp(12), dp(10), dp(12), dp(10))
    }
    val inputWrap = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
      topMargin = dp(20)
    }
    root.addView(input, inputWrap)

    message = TextView(this).apply {
      setTextColor(Color.parseColor("#E08A5A"))
      textSize = 14f
      gravity = Gravity.CENTER
      setPadding(0, dp(10), 0, 0)
    }
    root.addView(message)

    val confirm = Button(this).apply {
      text = "تأكيد"
      setTextColor(Color.parseColor("#FFF6EA"))
      setBackgroundColor(Color.parseColor("#A63D22"))
      textSize = 18f
    }
    val btnWrap = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(56)).apply {
      topMargin = dp(18)
    }
    confirm.setOnClickListener { check() }
    root.addView(confirm, btnWrap)

    setContentView(root)
  }

  private fun nextProblem() {
    val a = Random.nextInt(11, 50)
    val b = Random.nextInt(11, 50)
    answer = a + b
    question.text = "$a + $b"
    input.setText("")
    counter.text = "صح $solved من 3"
  }

  private fun check() {
    val v = input.text.toString().trim().toIntOrNull()
    if (v == answer) {
      solved++
      message.text = "صح"
      if (solved >= 3) {
        stopRing()
        finishAndRemoveTask()
      } else {
        nextProblem()
      }
    } else {
      // غلط: الرنين بيفضل شغال والسؤال نفسه بيتكرر — مفيش مؤقت ومفيش إغلاق غير بالحل
      message.text = "غلط — ركز تاني"
      input.setText("")
    }
  }

  private fun startRing() {
    try {
      val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
      player = MediaPlayer().apply {
        setDataSource(this@AlarmActivity, uri)
        setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        )
        isLooping = true
        prepare()
        start()
      }
    } catch (_: Exception) {
    }
  }

  private fun stopRing() {
    try {
      player?.stop()
      player?.release()
    } catch (_: Exception) {
    }
    player = null
  }

  override fun onDestroy() {
    stopRing()
    super.onDestroy()
  }

  @Deprecated("المنبه مش بيقفل بزر الرجوع")
  override fun onBackPressed() {
    // مقفول عن قصد: لازم يحل ٣ مسائل
  }
}
