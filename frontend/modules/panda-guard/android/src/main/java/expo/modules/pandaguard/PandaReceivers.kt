package expo.modules.pandaguard

import android.app.admin.DeviceAdminReceiver
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class PandaAdminReceiver : DeviceAdminReceiver()

class PandaBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action == Intent.ACTION_BOOT_COMPLETED && PandaState.isActive(context)) {
      try {
        PandaGuardService.launch(context, false)
      } catch (_: Exception) {
      }
    }
  }
}
