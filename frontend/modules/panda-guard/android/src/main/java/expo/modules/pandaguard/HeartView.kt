package expo.modules.pandaguard

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Shader
import android.graphics.Typeface
import android.view.View

class HeartView(context: Context) : View(context) {
  private val fill = Paint(Paint.ANTI_ALIAS_FLAG)
  private val shine = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.argb(90, 255, 255, 255) }
  private val text = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.WHITE
    textAlign = Paint.Align.CENTER
    typeface = Typeface.DEFAULT_BOLD
  }
  private val path = Path()
  private var label = ""

  init {
    setLayerType(LAYER_TYPE_SOFTWARE, null)
  }

  fun setSeconds(s: Long) {
    val v = if (s < 0) 0 else s
    val next = String.format("%d:%02d", v / 60, v % 60)
    if (next != label) {
      label = next
      invalidate()
    }
  }

  override fun onDraw(canvas: Canvas) {
    val w = width.toFloat()
    val h = height.toFloat()
    path.reset()
    path.moveTo(w * 0.5f, h * 0.26f)
    path.cubicTo(w * 0.5f, h * 0.02f, w * 0.04f, h * 0.0f, w * 0.04f, h * 0.32f)
    path.cubicTo(w * 0.04f, h * 0.6f, w * 0.38f, h * 0.78f, w * 0.5f, h * 0.94f)
    path.cubicTo(w * 0.62f, h * 0.78f, w * 0.96f, h * 0.6f, w * 0.96f, h * 0.32f)
    path.cubicTo(w * 0.96f, h * 0.0f, w * 0.5f, h * 0.02f, w * 0.5f, h * 0.26f)
    path.close()
    fill.shader = LinearGradient(0f, 0f, 0f, h, Color.parseColor("#FF8FAB"), Color.parseColor("#F2547D"), Shader.TileMode.CLAMP)
    fill.setShadowLayer(h * 0.06f, 0f, h * 0.03f, Color.argb(90, 120, 20, 50))
    canvas.drawPath(path, fill)
    canvas.drawOval(w * 0.16f, h * 0.12f, w * 0.36f, h * 0.26f, shine)
    text.textSize = h * 0.27f
    canvas.drawText(label, w * 0.5f, h * 0.54f, text)
  }
}
