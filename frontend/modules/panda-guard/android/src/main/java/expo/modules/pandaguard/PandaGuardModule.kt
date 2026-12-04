package expo.modules.pandaguard

import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PandaGuardModule : Module() {
  private val ctx: Context
    get() = appContext.reactContext ?: throw IllegalStateException("React context lost")

  private val admin: ComponentName
    get() = ComponentName(ctx, PandaAdminReceiver::class.java)

  private fun dpm() = ctx.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

  private fun launch(i: Intent) {
    val act = appContext.currentActivity
    if (act != null) act.startActivity(i) else ctx.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  override fun definition() = ModuleDefinition {
    Name("PandaGuard")

    Function("hasOverlayPermission") {
      Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(ctx)
    }

    Function("openOverlaySettings") {
      launch(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + ctx.packageName)))
    }

    Function("isAdminActive") {
      dpm().isAdminActive(admin)
    }

    Function("requestAdmin") {
      launch(
        Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN)
          .putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, admin)
          .putExtra(
            DevicePolicyManager.EXTRA_ADD_EXPLANATION,
            "Serve a PandaPausa per bloccare lo schermo quando il tempo è finito.",
          ),
      )
    }

    Function("isDeviceSecure") {
      (ctx.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager).isDeviceSecure
    }

    Function("start") { totalSec: Int, warnSec: Int ->
      PandaState.start(ctx, totalSec, warnSec)
      PandaGuardService.launch(ctx, false)
    }

    Function("stop") {
      PandaState.stop(ctx)
      ctx.stopService(Intent(ctx, PandaGuardService::class.java))
    }

    Function("preview") {
      PandaGuardService.launch(ctx, true)
    }

    Function("getStatus") {
      mapOf(
        "active" to PandaState.isActive(ctx),
        "remainingSec" to PandaState.remainingMs(ctx) / 1000.0,
        "totalSec" to PandaState.totalSec(ctx),
        "warnSec" to PandaState.warnSec(ctx),
      )
    }
  }
}
