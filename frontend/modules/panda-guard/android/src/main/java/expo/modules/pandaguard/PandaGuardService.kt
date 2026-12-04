package expo.modules.pandaguard

import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.AnimationDrawable
import android.graphics.drawable.GradientDrawable
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.OvershootInterpolator
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.ceil
import kotlin.math.min

class PandaGuardService : Service() {
  companion object {
    const val ACTION_PREVIEW = "expo.modules.pandaguard.PREVIEW"
    private const val CHANNEL = "panda_guard"
    private const val NOTIF_ID = 4711
    private const val VOICE_EVERY_MS = 45_000L
    private const val PREVIEW_MS = 12_000L

    fun launch(c: Context, preview: Boolean) {
      val i = Intent(c, PandaGuardService::class.java)
      if (preview) i.action = ACTION_PREVIEW
      if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i) else c.startService(i)
    }
  }

  private val handler = Handler(Looper.getMainLooper())
  private var overlay: View? = null
  private var heart: HeartView? = null
  private var anim: AnimationDrawable? = null
  private var music: MediaPlayer? = null
  private var voice: MediaPlayer? = null
  private var lastTick = 0L
  private var lastVoice = 0L
  private var previewMs = 0L
  private var running = false

  private val tick = object : Runnable {
    override fun run() {
      if (!running) return
      step()
      if (running) handler.postDelayed(this, 1000)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    startAsForeground()
    if (intent?.action == ACTION_PREVIEW) previewMs = PREVIEW_MS
    if (!PandaState.isActive(this) && previewMs <= 0) {
      shutdown()
      return START_NOT_STICKY
    }
    if (!running) {
      running = true
      lastTick = SystemClock.elapsedRealtime()
      handler.post(tick)
    }
    return START_STICKY
  }

  override fun onDestroy() {
    running = false
    handler.removeCallbacks(tick)
    hideOverlay()
    super.onDestroy()
  }

  private fun inUse(): Boolean {
    val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
    val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    return pm.isInteractive && !km.isKeyguardLocked
  }

  private fun step() {
    val now = SystemClock.elapsedRealtime()
    // Clamp so time spent with the screen off (device asleep) is never counted.
    val dt = min(now - lastTick, 2000L)
    lastTick = now
    val using = inUse()

    if (previewMs > 0) {
      if (using) previewMs -= dt
      if (previewMs > 0) {
        showOverlay()
        heart?.setSeconds(ceil(previewMs / 1000.0).toLong())
        if (using) resumeAudio(now) else pauseAudio()
        return
      }
      previewMs = 0
      hideOverlay()
    }

    if (!PandaState.isActive(this)) {
      shutdown()
      return
    }

    var remaining = PandaState.remainingMs(this)
    if (using) {
      remaining -= dt
      PandaState.setRemaining(this, remaining)
    }
    if (remaining <= 0) {
      lockDevice()
      return
    }
    if (remaining <= PandaState.warnSec(this) * 1000L) {
      showOverlay()
      heart?.setSeconds(ceil(remaining / 1000.0).toLong())
      if (using) resumeAudio(now) else pauseAudio()
    } else {
      hideOverlay()
    }
  }

  private fun lockDevice() {
    PandaState.stop(this)
    hideOverlay()
    val dpm = getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
    if (dpm.isAdminActive(ComponentName(this, PandaAdminReceiver::class.java))) {
      try {
        dpm.lockNow()
      } catch (_: Exception) {
      }
    }
    shutdown()
  }

  private fun shutdown() {
    running = false
    handler.removeCallbacks(tick)
    hideOverlay()
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun showOverlay() {
    if (overlay != null) return
    if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) return
    val d = resources.displayMetrics.density
    val wrap = LinearLayout.LayoutParams.WRAP_CONTENT

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
    }
    val bubble = TextView(this).apply {
      text = "È ora di fare una pausa!"
      setTextColor(Color.parseColor("#FB6F92"))
      textSize = 14f
      typeface = Typeface.DEFAULT_BOLD
      setPadding((14 * d).toInt(), (8 * d).toInt(), (14 * d).toInt(), (8 * d).toInt())
      background = GradientDrawable().apply {
        setColor(Color.WHITE)
        cornerRadius = 18 * d
        setStroke((2 * d).toInt(), Color.parseColor("#FFC2D1"))
      }
      elevation = 4 * d
    }
    val img = ImageView(this).apply {
      setImageResource(R.drawable.panda_anim)
      scaleType = ImageView.ScaleType.FIT_CENTER
    }
    val h = HeartView(this)
    root.addView(bubble, LinearLayout.LayoutParams(wrap, wrap).apply { bottomMargin = (4 * d).toInt() })
    root.addView(img, LinearLayout.LayoutParams((130 * d).toInt(), (163 * d).toInt()))
    root.addView(h, LinearLayout.LayoutParams((88 * d).toInt(), (80 * d).toInt()).apply { topMargin = (-12 * d).toInt() })

    @Suppress("DEPRECATION")
    val type = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE
    val lp = WindowManager.LayoutParams(
      wrap, wrap, type,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT,
    ).apply {
      gravity = Gravity.BOTTOM or Gravity.END
      x = (12 * d).toInt()
      y = (96 * d).toInt()
    }
    try {
      (getSystemService(Context.WINDOW_SERVICE) as WindowManager).addView(root, lp)
    } catch (_: Exception) {
      return
    }
    overlay = root
    heart = h
    (img.drawable as? AnimationDrawable)?.let { a ->
      anim = a
      img.post { a.start() }
    }
    lastVoice = 0L
    root.scaleX = 0.3f
    root.scaleY = 0.3f
    root.alpha = 0f
    root.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(450).setInterpolator(OvershootInterpolator()).start()
  }

  private fun hideOverlay() {
    anim?.stop()
    anim = null
    overlay?.let {
      try {
        (getSystemService(Context.WINDOW_SERVICE) as WindowManager).removeView(it)
      } catch (_: Exception) {
      }
    }
    overlay = null
    heart = null
    releaseAudio()
    lastVoice = 0L
  }

  private fun resumeAudio(now: Long) {
    if (music == null) {
      music = MediaPlayer.create(this, R.raw.panda_music)?.apply {
        isLooping = true
        setVolume(0.3f, 0.3f)
      }
    }
    music?.let { if (!it.isPlaying) it.start() }
    if (lastVoice == 0L || now - lastVoice >= VOICE_EVERY_MS) {
      lastVoice = now
      playVoice()
    }
  }

  private fun playVoice() {
    voice?.release()
    music?.setVolume(0.1f, 0.1f)
    voice = MediaPlayer.create(this, R.raw.panda_voice)?.apply {
      setVolume(1f, 1f)
      setOnCompletionListener { music?.setVolume(0.3f, 0.3f) }
      start()
    }
  }

  private fun pauseAudio() {
    music?.let { if (it.isPlaying) it.pause() }
  }

  private fun releaseAudio() {
    music?.release()
    music = null
    voice?.release()
    voice = null
  }

  private fun startAsForeground() {
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= 26) {
      nm.createNotificationChannel(NotificationChannel(CHANNEL, "PandaPausa", NotificationManager.IMPORTANCE_LOW))
    }
    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
    val pi = launchIntent?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }
    @Suppress("DEPRECATION")
    val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CHANNEL) else Notification.Builder(this)
    val n = b.setContentTitle("PandaPausa è attivo")
      .setContentText("Il panda tiene d'occhio il tempo davanti allo schermo")
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setOngoing(true)
      .setContentIntent(pi)
      .build()
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIF_ID, n)
    }
  }
}
