import ExpoModulesCore

private var shareIntentModuleInstance: ShareIntentModule?

public class ShareIntentModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ShareIntent")

    Events("onShareReceived")

    OnCreate {
      shareIntentModuleInstance = self
    }

    OnDestroy {
      shareIntentModuleInstance = nil
    }

    OnAppEntersForeground {
      let pending = ShareIntentStorage.shared.getPending()
      guard let latest = pending.last else {
        return
      }
      ShareIntentModule.emitShareReceived(payload: latest)
    }

    AsyncFunction("getPendingShares") { () -> [[String: Any]] in
      return ShareIntentStorage.shared.getPending()
    }

    AsyncFunction("markShareConsumed") { (shareId: String) in
      ShareIntentStorage.shared.markConsumed(shareId: shareId)
    }
  }

  static func emitShareReceived(payload: [String: Any]) {
    shareIntentModuleInstance?.sendEvent("onShareReceived", payload)
  }
}
