package expo.modules.shareintent

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ShareIntentModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ShareIntent")

    Events("onShareReceived")

    OnCreate {
      moduleInstance = this@ShareIntentModule
    }

    AsyncFunction("getPendingShares") {
      val context = appContext.reactContext?.applicationContext
        ?: return@AsyncFunction emptyList<Map<String, Any?>>()
      ShareIntentStorage.getPending(context)
    }

    AsyncFunction("markShareConsumed") { shareId: String ->
      val context = appContext.reactContext?.applicationContext ?: return@AsyncFunction
      ShareIntentStorage.markConsumed(context, shareId)
    }
  }

  companion object {
    @Volatile
    private var moduleInstance: ShareIntentModule? = null

    fun emitShareReceived(payload: SharePayloadData) {
      moduleInstance?.sendEvent("onShareReceived", payload.toMap())
    }
  }
}
