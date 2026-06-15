const { withAppBuildGradle } = require('@expo/config-plugins');

const WORK_MANAGER_DEP = 'androidx.work:work-runtime-ktx:2.9.1';
const OKHTTP_DEP = 'com.squareup.okhttp3:okhttp:4.12.0';
const SECURITY_CRYPTO_DEP = 'androidx.security:security-crypto:1.1.0-alpha06';

function ensureDependency(contents, dep) {
  if (contents.includes(dep)) {
    return contents;
  }

  return contents.replace(
    /dependencies\s*\{/,
    `dependencies {\n    implementation "${dep}"`,
  );
}

function withAndroidShareIntentGradle(config) {
  const ingestBaseUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.example.com';

  config = withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;

    contents = ensureDependency(contents, WORK_MANAGER_DEP);
    contents = ensureDependency(contents, OKHTTP_DEP);
    contents = ensureDependency(contents, SECURITY_CRYPTO_DEP);

    if (!contents.includes('INGEST_BASE_URL')) {
      contents = contents.replace(
        /android\s*\{/,
        `android {\n    buildFeatures {\n        buildConfig true\n    }`,
      );

      contents = contents.replace(
        /defaultConfig\s*\{/,
        `defaultConfig {\n        buildConfigField "String", "INGEST_BASE_URL", "\\"${ingestBaseUrl}\\""`,
      );
    }

    cfg.modResults.contents = contents;
    return cfg;
  });

  return config;
}

module.exports = withAndroidShareIntentGradle;
