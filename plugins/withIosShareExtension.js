const fs = require('fs');
const path = require('path');
const {
  withDangerousMod,
  withEntitlementsPlist,
  withXcodeProject,
  IOSConfig,
} = require('@expo/config-plugins');

const EXTENSION_NAME = 'ShareExtension';
const APP_GROUP = 'group.com.reelroadmap.share';

function copyShareExtension(projectRoot, iosRoot) {
  const sourceDir = path.join(projectRoot, 'targets', EXTENSION_NAME);
  const targetDir = path.join(iosRoot, EXTENSION_NAME);

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Missing Share Extension source at ${sourceDir}`);
  }

  fs.mkdirSync(targetDir, { recursive: true });

  for (const file of fs.readdirSync(sourceDir)) {
    fs.copyFileSync(path.join(sourceDir, file), path.join(targetDir, file));
  }
}

function withIosShareExtension(config) {
  config = withEntitlementsPlist(config, (cfg) => {
    cfg.modResults['com.apple.security.application-groups'] = [APP_GROUP];
    return cfg;
  });

  config = withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const iosRoot = cfg.modRequest.platformProjectRoot;
      copyShareExtension(cfg.modRequest.projectRoot, iosRoot);
      return cfg;
    },
  ]);

  config = withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const bundleId = cfg.ios?.bundleIdentifier ?? 'com.reelroadmap.app';
    const extensionBundleId = `${bundleId}.ShareExtension`;

    if (project.pbxTargetByName(EXTENSION_NAME)) {
      return cfg;
    }

    const extensionTarget = project.addTarget(
      EXTENSION_NAME,
      'app_extension',
      EXTENSION_NAME,
      extensionBundleId,
    );

    const extensionGroup = project.addPbxGroup(
      [
        `${EXTENSION_NAME}/ShareViewController.swift`,
        `${EXTENSION_NAME}/ShareIntentStorage.swift`,
        `${EXTENSION_NAME}/ReelUrlParser.swift`,
        `${EXTENSION_NAME}/Info.plist`,
        `${EXTENSION_NAME}/ShareExtension.entitlements`,
      ],
      EXTENSION_NAME,
      EXTENSION_NAME,
    );

    const groups = project.hash.project.objects.PBXGroup;
    Object.keys(groups).forEach((key) => {
      if (typeof groups[key] === 'object' && groups[key].name === undefined) {
        const children = groups[key].children;
        if (Array.isArray(children)) {
          children.push({
            value: extensionGroup.uuid,
            comment: EXTENSION_NAME,
          });
        }
      }
    });

    project.addBuildPhase(
      [
        `${EXTENSION_NAME}/ShareViewController.swift`,
        `${EXTENSION_NAME}/ShareIntentStorage.swift`,
        `${EXTENSION_NAME}/ReelUrlParser.swift`,
      ],
      'PBXSourcesBuildPhase',
      'Sources',
      extensionTarget.uuid,
    );

    project.addBuildPhase(
      [],
      'PBXResourcesBuildPhase',
      'Resources',
      extensionTarget.uuid,
    );

    project.addBuildPhase(
      [],
      'PBXFrameworksBuildPhase',
      'Frameworks',
      extensionTarget.uuid,
    );

    const configurations = project.pbxXCBuildConfigurationSection();
    Object.keys(configurations).forEach((key) => {
      const buildConfig = configurations[key];
      if (
        typeof buildConfig === 'object' &&
        buildConfig.buildSettings?.PRODUCT_NAME === `"${EXTENSION_NAME}"`
      ) {
        buildConfig.buildSettings.INFOPLIST_FILE = `${EXTENSION_NAME}/Info.plist`;
        buildConfig.buildSettings.CODE_SIGN_ENTITLEMENTS = `${EXTENSION_NAME}/ShareExtension.entitlements`;
        buildConfig.buildSettings.IPHONEOS_DEPLOYMENT_TARGET = '15.1';
        buildConfig.buildSettings.SWIFT_VERSION = '5.0';
        buildConfig.buildSettings.TARGETED_DEVICE_FAMILY = '"1"';
      }
    });

    const mainTarget = project.getFirstTarget().firstTarget;
    project.addTargetDependency(mainTarget.uuid, [
      { target: extensionTarget.uuid, targetProxy: extensionTarget.uuid },
    ]);

    IOSConfig.XcodeUtils.getProjectName(project);

    return cfg;
  });

  return config;
}

module.exports = withIosShareExtension;
