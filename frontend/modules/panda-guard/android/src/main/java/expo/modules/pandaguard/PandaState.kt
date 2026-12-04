package expo.modules.pandaguard

import android.content.Context

object PandaState {
  private fun sp(c: Context) = c.getSharedPreferences("panda_guard", Context.MODE_PRIVATE)

  fun isActive(c: Context) = sp(c).getBoolean("active", false)
  fun remainingMs(c: Context) = sp(c).getLong("remaining", 0L)
  fun setRemaining(c: Context, v: Long) = sp(c).edit().putLong("remaining", v).apply()
  fun warnSec(c: Context) = sp(c).getInt("warn", 0)
  fun totalSec(c: Context) = sp(c).getInt("total", 0)

  fun start(c: Context, totalSec: Int, warnSec: Int) = sp(c).edit()
    .putBoolean("active", true)
    .putInt("total", totalSec)
    .putInt("warn", warnSec)
    .putLong("remaining", totalSec * 1000L)
    .apply()

  fun stop(c: Context) = sp(c).edit().putBoolean("active", false).apply()
}
