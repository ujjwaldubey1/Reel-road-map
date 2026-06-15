package expo.modules.shareintent

import android.app.Activity
import android.content.Context
import android.content.Intent
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class ShareIngestWorker(
  context: Context,
  params: WorkerParameters,
) : CoroutineWorker(context, params) {

  override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
    val shareId = inputData.getString(KEY_SHARE_ID) ?: return@withContext Result.failure()
    val reelUrl = inputData.getString(KEY_REEL_URL)

    if (reelUrl.isNullOrBlank()) {
      return@withContext Result.success()
    }

    val baseUrl = resolveBaseUrl()
    if (baseUrl.isBlank()) {
      return@withContext Result.success()
    }

    try {
      val body = JSONObject()
        .put("reelUrl", reelUrl)
        .put("shareId", shareId)
        .put("source", "android_intent")
        .toString()

      val request = Request.Builder()
        .url("$baseUrl/ingest/reel")
        .addHeader("Content-Type", "application/json")
        .addHeader("X-Idempotency-Key", shareId)
        .post(body.toRequestBody("application/json".toMediaType()))
        .build()

      val response = OkHttpClient().newCall(request).execute()
      response.use { httpResponse ->
        if (httpResponse.isSuccessful) {
          ShareIntentStorage.markNativeIngested(applicationContext, shareId)
          Result.success()
        } else {
          Result.retry()
        }
      }
    } catch (_: Exception) {
      Result.retry()
    }
  }

  companion object {
    private const val KEY_SHARE_ID = "shareId"
    private const val KEY_REEL_URL = "reelUrl"
    private const val WORK_PREFIX = "share_ingest_"

    fun enqueue(context: Context, shareId: String, reelUrl: String?) {
      if (reelUrl.isNullOrBlank()) {
        return
      }

      val constraints = Constraints.Builder()
        .setRequiredNetworkType(NetworkType.CONNECTED)
        .build()

      val request = OneTimeWorkRequestBuilder<ShareIngestWorker>()
        .setConstraints(constraints)
        .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
        .setInputData(
          Data.Builder()
            .putString(KEY_SHARE_ID, shareId)
            .putString(KEY_REEL_URL, reelUrl)
            .build(),
        )
        .build()

      WorkManager.getInstance(context).enqueueUniqueWork(
        "$WORK_PREFIX$shareId",
        ExistingWorkPolicy.KEEP,
        request,
      )
    }

    private fun resolveBaseUrl(): String {
      return try {
        val clazz = Class.forName("com.reelroadmap.app.BuildConfig")
        val field = clazz.getField("INGEST_BASE_URL")
        (field.get(null) as? String).orEmpty()
      } catch (_: Exception) {
        ""
      }
    }
  }
}

object ShareIntentActivityLifecycleListener {
  fun onCreate(activity: Activity) {
    handleIntent(activity, activity.intent)
  }

  fun onNewIntent(activity: Activity, intent: Intent?) {
    handleIntent(activity, intent)
  }

  private fun handleIntent(activity: Activity, intent: Intent?) {
    if (intent?.action != Intent.ACTION_SEND) {
      return
    }

    if (intent.type != "text/plain") {
      return
    }

    val rawText = intent.getStringExtra(Intent.EXTRA_TEXT)
      ?: intent.clipData?.getItemAt(0)?.text?.toString()
      ?: return

    val payload = SharePayloadData.create(rawText)
    ShareIntentStorage.enqueue(activity, payload)

    activity.intent = Intent(activity, activity.javaClass).apply {
      action = Intent.ACTION_MAIN
      addCategory(Intent.CATEGORY_LAUNCHER)
    }

    ShareIngestWorker.enqueue(activity, payload.shareId, payload.reelUrl)
    ShareIntentModule.emitShareReceived(payload)
  }
}
