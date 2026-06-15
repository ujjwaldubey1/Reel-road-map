const {
  withAndroidManifest,
  withMainActivity,
  AndroidConfig,
} = require('@expo/config-plugins');

const SHARE_LISTENER_IMPORT =
  'import expo.modules.shareintent.ShareIntentActivityLifecycleListener';

function addShareIntentHooks(contents) {
  if (contents.includes('ShareIntentActivityLifecycleListener')) {
    return contents;
  }

  let updated = contents;

  if (!updated.includes(SHARE_LISTENER_IMPORT)) {
    updated = updated.replace(
      /^(package [^\n]+\n)/m,
      `$1\n${SHARE_LISTENER_IMPORT}\n`,
    );
  }

  updated = updated.replace(
    /super\.onCreate\((null|savedInstanceState)\)/,
    (match) =>
      `${match}\n    ShareIntentActivityLifecycleListener.onCreate(this)`,
  );

  if (!updated.includes('fun onNewIntent')) {
    updated = updated.replace(
      /\n}\s*$/,
      `
  override fun onNewIntent(intent: android.content.Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    ShareIntentActivityLifecycleListener.onNewIntent(this, intent)
  }
}
`,
    );
  }

  return updated;
}

function withAndroidShareIntent(config) {
  config = withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    const mainActivity = AndroidConfig.Manifest.getMainActivityOrThrow(manifest);

    mainActivity.$['android:launchMode'] = 'singleTask';

    const intentFilters = mainActivity['intent-filter'] ?? [];
    const hasSendFilter = intentFilters.some((filter) =>
      filter.action?.some(
        (action) => action.$?.['android:name'] === 'android.intent.action.SEND',
      ),
    );

    if (!hasSendFilter) {
      intentFilters.push({
        action: [{ $: { 'android:name': 'android.intent.action.SEND' } }],
        category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
        data: [{ $: { 'android:mimeType': 'text/plain' } }],
      });
    }

    mainActivity['intent-filter'] = intentFilters;
    return cfg;
  });

  config = withMainActivity(config, (cfg) => {
    cfg.modResults.contents = addShareIntentHooks(cfg.modResults.contents);
    return cfg;
  });

  return config;
}

module.exports = withAndroidShareIntent;
