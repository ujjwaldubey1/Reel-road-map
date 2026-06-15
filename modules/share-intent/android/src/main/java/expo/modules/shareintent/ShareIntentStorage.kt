package expo.modules.shareintent

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

data class SharePayloadData(
  val shareId: String,
  val rawText: String,
  val reelUrl: String?,
  val receivedAt: Long,
  val source: String,
  val nativeIngested: Boolean,
  val consumed: Boolean = false,
) {
  fun toMap(): Map<String, Any?> = mapOf(
    "shareId" to shareId,
    "rawText" to rawText,
    "reelUrl" to reelUrl,
    "receivedAt" to receivedAt,
    "source" to source,
    "nativeIngested" to nativeIngested,
  )

  fun toJson(): JSONObject {
    return JSONObject().apply {
      put("shareId", shareId)
      put("rawText", rawText)
      put("reelUrl", reelUrl)
      put("receivedAt", receivedAt)
      put("source", source)
      put("nativeIngested", nativeIngested)
      put("consumed", consumed)
    }
  }

  companion object {
    fun fromJson(json: JSONObject): SharePayloadData {
      return SharePayloadData(
        shareId = json.getString("shareId"),
        rawText = json.getString("rawText"),
        reelUrl = json.optString("reelUrl").ifBlank { null },
        receivedAt = json.getLong("receivedAt"),
        source = json.getString("source"),
        nativeIngested = json.optBoolean("nativeIngested", false),
        consumed = json.optBoolean("consumed", false),
      )
    }

    fun create(rawText: String, source: String = "android_intent"): SharePayloadData {
      return SharePayloadData(
        shareId = UUID.randomUUID().toString(),
        rawText = rawText,
        reelUrl = ReelUrlParser.parse(rawText),
        receivedAt = System.currentTimeMillis(),
        source = source,
        nativeIngested = false,
      )
    }
  }
}

object ShareIntentStorage {
  private const val PREFS_NAME = "share_intent_secure_prefs"
  private const val KEY_QUEUE = "pending_shares"

  @Synchronized
  private fun prefs(context: Context): SharedPreferences {
    val masterKey = MasterKey.Builder(context)
      .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
      .build()

    return EncryptedSharedPreferences.create(
      context,
      PREFS_NAME,
      masterKey,
      EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
      EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )
  }

  @Synchronized
  fun enqueue(context: Context, payload: SharePayloadData) {
    val all = readAll(context)
    val duplicate = all.any { existing ->
      existing.rawText == payload.rawText && !existing.consumed
    }
    if (duplicate) {
      return
    }
    all.add(payload)
    writeAll(context, all)
  }

  @Synchronized
  fun getPending(context: Context): List<Map<String, Any?>> {
    return readAll(context)
      .filter { !it.consumed }
      .map { it.toMap() }
  }

  @Synchronized
  fun markConsumed(context: Context, shareId: String) {
    val all = readAll(context)
    val updated = all.map { item ->
      if (item.shareId == shareId) item.copy(consumed = true) else item
    }
    writeAll(context, updated)
  }

  @Synchronized
  fun markNativeIngested(context: Context, shareId: String) {
    val all = readAll(context)
    val updated = all.map { item ->
      if (item.shareId == shareId) item.copy(nativeIngested = true) else item
    }
    writeAll(context, updated)
  }

  @Synchronized
  fun findByShareId(context: Context, shareId: String): SharePayloadData? {
    return readAll(context).firstOrNull { it.shareId == shareId }
  }

  private fun readAll(context: Context): MutableList<SharePayloadData> {
    val raw = prefs(context).getString(KEY_QUEUE, "[]") ?: "[]"
    val array = JSONArray(raw)
    val items = mutableListOf<SharePayloadData>()
    for (index in 0 until array.length()) {
      items.add(SharePayloadData.fromJson(array.getJSONObject(index)))
    }
    return items
  }

  private fun writeAll(context: Context, items: List<SharePayloadData>) {
    val array = JSONArray()
    items.forEach { array.put(it.toJson()) }
    prefs(context).edit().putString(KEY_QUEUE, array.toString()).apply()
  }
}
