import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {join, resolve, relative, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {documentos} from '../datos/documentos.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const distDir = join(root, 'dist');

const PROFILES = {
  demo: {
    id: 'demo',
    packageName: 'com.metroedu.demo',
    label: 'MetroEdu DEMO',
    versionCode: 56,
    versionName: '56-demo',
    isDemo: true,
    virtualHost: 'demo.metroedu.local',
    fileProviderAuthority: '',
    buildDir: join(root, 'build', 'apk-demo'),
    finalApk: join(distDir, 'MetroEdu-DEMO.apk'),
    keystorePath: join(root, 'android', 'demo.keystore'),
    keystoreAlias: 'metroedu-demo',
    keystorePass: 'metroedu-demo-pass',
    validityDays: 365,
    dname: 'CN=MetroEdu DEMO, OU=Aula Tecnica, O=MetroEdu, L=Bilbao, S=Bizkaia, C=ES'
  },
  full: {
    id: 'full',
    packageName: 'com.metroedu.app',
    label: 'MetroEdu',
    versionCode: 56,
    versionName: '56',
    isDemo: false,
    virtualHost: 'app.metroedu.local',
    fileProviderAuthority: 'com.metroedu.app.files',
    buildDir: join(root, 'build', 'apk-full'),
    finalApk: join(distDir, 'MetroEdu.apk'),
    keystorePath: join(root, 'android', 'app.keystore'),
    keystoreAlias: 'metroedu-app',
    keystorePass: 'metroedu-app-pass',
    validityDays: 3650,
    dname: 'CN=MetroEdu, OU=Aula Tecnica, O=MetroEdu, L=Bilbao, S=Bizkaia, C=ES'
  }
};

function exe(name) {
  return process.platform === 'win32' ? name + '.exe' : name;
}

function findSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : null,
    process.env.HOME ? join(process.env.HOME, 'Android', 'Sdk') : null
  ].filter(Boolean);
  for (const dir of candidates) {
    if (existsSync(join(dir, 'platforms')) && existsSync(join(dir, 'build-tools'))) {
      return dir;
    }
  }
  throw Error('No se encontró Android SDK. Configura ANDROID_HOME o instala el SDK.');
}

function pickVersionDir(parent, filterFn, prefer = []) {
  const items = readdirSync(parent)
    .filter(name => statSync(join(parent, name)).isDirectory() && filterFn(name))
    .sort((a, b) => b.localeCompare(a, undefined, {numeric: true}));
  for (const p of prefer) {
    if (items.includes(p)) return join(parent, p);
  }
  if (!items.length) throw Error('No se encontró versión válida en ' + parent);
  return join(parent, items[0]);
}

function findJdkTool(name) {
  const binName = exe(name);
  if (process.env.JAVA_HOME) {
    const p = join(process.env.JAVA_HOME, 'bin', binName);
    if (existsSync(p)) return p;
  }
  if (process.platform === 'win32') {
    const javaBase = 'C:\\Program Files\\Java';
    if (existsSync(javaBase)) {
      const jdks = readdirSync(javaBase).filter(d => d.startsWith('jdk')).sort((a, b) => b.localeCompare(a, undefined, {numeric: true}));
      for (const jdk of jdks) {
        const p = join(javaBase, jdk, 'bin', binName);
        if (existsSync(p)) return p;
      }
    }
  }
  return name;
}

function run(cmd, args) {
  execFileSync(cmd, args, {stdio: 'inherit'});
}

function copyFile(assetsWww, relSrc, relDst = relSrc) {
  const src = join(root, relSrc);
  const dst = join(assetsWww, relDst);
  if (!existsSync(src)) throw Error('Falta archivo obligatorio: ' + relSrc);
  mkdirSync(dirname(dst), {recursive: true});
  cpSync(src, dst);
}

function copyMatching(assetsWww, relDir, predicate) {
  const dir = join(root, relDir);
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isFile()) continue;
    if (predicate(name)) copyFile(assetsWww, join(relDir, name));
  }
}

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function patchHtmlFiles(assetsWww, isDemo, buildTimeMs) {
  const snippet = isDemo
    ? `<script>window.__METROEDU_DEMO__={buildTime:${buildTimeMs}};</script>`
    : `<script>window.__METROEDU_APK__={demo:false,buildTime:${buildTimeMs}};</script>`;
  for (const full of walkFiles(assetsWww)) {
    if (!full.endsWith('.html')) continue;
    let html = readFileSync(full, 'utf8');
    html = html.replace(/<link\s+rel=["']manifest["'][^>]*>\s*/gi, '');
    if (/<meta\s+charset=["']utf-8["']\s*>/i.test(html)) {
      html = html.replace(/(<meta\s+charset=["']utf-8["']\s*>)/i, `$1\n${snippet}`);
    } else if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/(<head[^>]*>)/i, `$1\n${snippet}`);
    } else {
      html = snippet + '\n' + html;
    }
    writeFileSync(full, html, 'utf8');
  }
}

function auditDemoAssets(assetsWww) {
  const forbiddenPatterns = [
    /(?:^|\/)catalogo(?:\/|$)/i,
    /(?:^|\/)buscar\./i,
    /(?:^|\/)revisiones\./i,
    /(?:^|\/)documentacion\./i,
    /(?:^|\/)fotos(?:\/|$)/i,
    /(?:^|\/)laminas(?:\/|$)/i,
    /(?:^|\/)sw\.js$/i,
    /(?:^|\/)edicion\.js$/i,
    /(?:^|\/)instalacion\.mjs$/i,
    /(?:^|\/)datos\/revisiones\.mjs$/i,
    /(?:^|\/)datos\/documentos\.mjs$/i,
    /(?:^|\/)datos\/busqueda\.mjs$/i,
    /(?:^|\/)datos\/coleccion\.mjs$/i,
    /\.pdf$/i,
    /\.svg$/i
  ];
  const files = walkFiles(assetsWww);
  const violations = [];
  for (const full of files) {
    const rel = relative(assetsWww, full).replaceAll('\\', '/');
    for (const re of forbiddenPatterns) {
      if (re.test(rel)) violations.push(`${rel} (coincide con ${re})`);
    }
  }
  if (violations.length) {
    throw Error('Auditoría DEMO fallida — archivos prohibidos incluidos:\n' + violations.join('\n'));
  }
  return files.length;
}

function auditFullAssets(assetsWww) {
  const forbiddenPatterns = [
    /(?:^|\/)fotos(?:\/|$)/i,
    /(?:^|\/)docs(?:\/|$)/i,
    /(?:^|\/)tests(?:\/|$)/i,
    /(?:^|\/)tools(?:\/|$)/i,
    /(?:^|\/)android(?:\/|$)/i,
    /(?:^|\/)node_modules(?:\/|$)/i,
    /(?:^|\/)sw\.js$/i,
    /(?:^|\/)edicion\.js$/i,
    /\.keystore$/i,
    /\.svg$/i
  ];
  const required = [
    'catalogo/index.html',
    'buscar.html',
    'documentacion.html',
    'revisiones.html',
    'planos/laminas/1.webp',
    'manual/original.pdf'
  ];
  const files = walkFiles(assetsWww);
  const relSet = new Set();
  const violations = [];
  for (const full of files) {
    const rel = relative(assetsWww, full).replaceAll('\\', '/');
    relSet.add(rel);
    for (const re of forbiddenPatterns) {
      if (re.test(rel)) violations.push(`${rel} (coincide con ${re})`);
    }
  }
  if (violations.length) {
    throw Error('Auditoría FULL fallida — archivos prohibidos incluidos:\n' + violations.join('\n'));
  }
  const missing = required.filter(r => !relSet.has(r));
  if (missing.length) {
    throw Error('Auditoría FULL fallida — faltan archivos obligatorios:\n' + missing.join('\n'));
  }
  return files.length;
}

function stageManual(assetsWww) {
  const guia = JSON.parse(readFileSync(join(root, 'manual/guia.json'), 'utf8'));
  for (const file of [
    'manual/index.html',
    'manual/manual.css',
    'manual/manual.js',
    'manual/referencias.mjs',
    'manual/referencias.json',
    'manual/guia.json'
  ]) copyFile(assetsWww, file);
  copyMatching(assetsWww, 'manual/figuras', name => /\.webp$/i.test(name));
  const fotosGuia = new Set(['1.webp', '34.webp', ...guia.chapters.flatMap(c => c.content.filter(b => b.kind === 'image').map(b => b.value))]);
  for (const foto of fotosGuia) {
    copyFile(assetsWww, `manual/${guia.edition}/${foto}`);
  }
}

function stageDemoAssets(assetsWww) {
  const rootFiles = [
    'index.html',
    'entrada.mjs',
    'planos.html',
    'averias.html',
    'averias-datos.js',
    'averias-retirada.js',
    'averias.js',
    'averias-bt3d.mjs',
    'averias-cuadro3d.mjs',
    'averias-pupitre3d.mjs',
    'averias.css',
    'navegacion.mjs',
    'barra-version.mjs',
    'barra-version.css',
    'modo-demo.mjs',
    'styles.css',
    'theme.js',
    'metro-192.png',
    'metro-512.png'
  ];
  for (const file of rootFiles) copyFile(assetsWww, file);

  copyFile(assetsWww, 'vendor/three/three.module.min.js');
  copyMatching(assetsWww, 'motor', name => /\.(?:m?js|css)$/.test(name));
  copyMatching(assetsWww, 'planos', name => /\.mjs$/.test(name) || name === 'visor.css' || name === 'encuadres.json');
  copyFile(assetsWww, 'datos/contenidos.mjs');
  copyFile(assetsWww, 'datos/encuadres.mjs');
  copyFile(assetsWww, 'datos/interiores.mjs');
  copyFile(assetsWww, 'datos/modelos.mjs');
  copyMatching(assetsWww, 'models', name => /\.(?:m?js)$/.test(name) || name === 'elementos.json');
  copyMatching(assetsWww, 'models/pegatinas', name => /\.webp$/i.test(name));
  copyFile(assetsWww, 'Planos_3D_coches/cotas_maestras.json');
  copyFile(assetsWww, 'Planos_Interiores_3D/cotas_interiores_maestras.json');

  stageManual(assetsWww);
}

function stageFullAssets(assetsWww) {
  copyMatching(assetsWww, '.', name =>
    /\.(?:html|m?js|css)$/.test(name)
    && !['sw.js', 'edicion.js', 'Aula Técnica.html'].includes(name)
  );
  copyFile(assetsWww, 'metro-192.png');
  copyFile(assetsWww, 'metro-512.png');

  copyMatching(assetsWww, 'catalogo', name => /\.(?:html|m?js|css)$/.test(name));
  copyMatching(assetsWww, 'datos', name => /\.mjs$/.test(name));
  copyMatching(assetsWww, 'motor', name => /\.(?:m?js|css)$/.test(name));
  copyMatching(assetsWww, 'planos', name => /\.mjs$/.test(name) || name === 'visor.css' || name === 'encuadres.json');
  copyMatching(assetsWww, 'planos/laminas', name => /\.webp$/i.test(name));
  copyMatching(assetsWww, 'planos/referencias', name => /\.webp$/i.test(name));
  copyMatching(assetsWww, 'models', name => /\.(?:m?js)$/.test(name) || name === 'elementos.json');
  copyMatching(assetsWww, 'models/pegatinas', name => /\.webp$/i.test(name));
  copyFile(assetsWww, 'vendor/three/three.module.min.js');
  copyFile(assetsWww, 'Planos_3D_coches/cotas_maestras.json');
  copyFile(assetsWww, 'Planos_Interiores_3D/cotas_interiores_maestras.json');

  stageManual(assetsWww);

  for (const doc of documentos) {
    copyFile(assetsWww, doc.ruta);
  }
}

function buildManifest(profile) {
  const providerXml = profile.fileProviderAuthority
    ? `
        <provider
            android:name="com.metroedu.core.ApkFileProvider"
            android:authorities="${profile.fileProviderAuthority}"
            android:exported="false"
            android:grantUriPermissions="true" />`
    : '';
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${profile.packageName}"
    android:versionCode="${profile.versionCode}"
    android:versionName="${profile.versionName}">

    <uses-sdk android:minSdkVersion="26" android:targetSdkVersion="35" />

    <application
        android:label="${profile.label}"
        android:icon="@mipmap/ic_launcher"
        android:allowBackup="false"
        android:hardwareAccelerated="true"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name="com.metroedu.core.MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>${providerXml}
    </application>
</manifest>
`;
}

function buildAppConfigJava(profile, buildTimeMs) {
  return `package com.metroedu.core;
final class AppBuildConfig {
    static final boolean IS_DEMO = ${profile.isDemo};
    static final long BUILD_TIME_MS = ${buildTimeMs}L;
    static final String VIRTUAL_HOST = "${profile.virtualHost}";
    static final String FILE_PROVIDER_AUTHORITY = "${profile.fileProviderAuthority}";
    private AppBuildConfig() {}
}
`;
}

function buildVariant(profile, tools, buildTimeMs) {
  const {buildDir, finalApk, isDemo} = profile;
  const assetsWww = join(buildDir, 'assets', 'www');
  const resDir = join(buildDir, 'res');
  const genDir = join(buildDir, 'gen');
  const genCoreDir = join(genDir, 'com', 'metroedu', 'core');
  const classesDir = join(buildDir, 'classes');
  const dexDir = join(buildDir, 'dex');
  const manifestPath = join(buildDir, 'AndroidManifest.xml');

  console.log(`\n=== Compilando ${profile.label} (${profile.packageName}) ===`);
  rmSync(buildDir, {recursive: true, force: true});
  mkdirSync(assetsWww, {recursive: true});
  mkdirSync(join(resDir, 'mipmap-xxhdpi'), {recursive: true});
  mkdirSync(join(resDir, 'mipmap-xxxhdpi'), {recursive: true});
  mkdirSync(genCoreDir, {recursive: true});
  mkdirSync(classesDir, {recursive: true});
  mkdirSync(dexDir, {recursive: true});
  mkdirSync(distDir, {recursive: true});

  if (isDemo) stageDemoAssets(assetsWww);
  else stageFullAssets(assetsWww);

  patchHtmlFiles(assetsWww, isDemo, buildTimeMs);
  const totalAssets = isDemo ? auditDemoAssets(assetsWww) : auditFullAssets(assetsWww);
  console.log(`Assets ${profile.id.toUpperCase()} preparados y auditados: ${totalAssets} archivos.`);

  cpSync(join(root, 'metro-192.png'), join(resDir, 'mipmap-xxhdpi', 'ic_launcher.png'));
  cpSync(join(root, 'metro-512.png'), join(resDir, 'mipmap-xxxhdpi', 'ic_launcher.png'));

  writeFileSync(manifestPath, buildManifest(profile), 'utf8');
  writeFileSync(join(genCoreDir, 'AppBuildConfig.java'), buildAppConfigJava(profile, buildTimeMs), 'utf8');

  const compiledRes = join(buildDir, 'compiled-res.zip');
  const unalignedApk = join(buildDir, 'unaligned.apk');
  const alignedApk = join(buildDir, 'aligned.apk');

  run(tools.aapt2, ['compile', '--dir', resDir, '-o', compiledRes]);
  run(tools.aapt2, [
    'link',
    '-I', tools.androidJar,
    '--manifest', manifestPath,
    '-R', compiledRes,
    '--auto-add-overlay',
    '--java', genDir,
    '-o', unalignedApk
  ]);

  const rJavaPath = join(genDir, ...profile.packageName.split('.'), 'R.java');
  const javaSources = [
    join(root, 'android', 'src', 'com', 'metroedu', 'core', 'DemoGuard.java'),
    join(root, 'android', 'src', 'com', 'metroedu', 'core', 'ApkFileProvider.java'),
    join(root, 'android', 'src', 'com', 'metroedu', 'core', 'MainActivity.java'),
    join(genCoreDir, 'AppBuildConfig.java'),
    ...(existsSync(rJavaPath) ? [rJavaPath] : [])
  ];
  run(tools.javac, ['--release', '11', '-cp', tools.androidJar, '-d', classesDir, ...javaSources]);

  const classFiles = walkFiles(classesDir).filter(f => f.endsWith('.class'));
  run(tools.java, ['-cp', tools.d8Jar, 'com.android.tools.r8.D8', '--min-api', '26', '--lib', tools.androidJar, '--output', dexDir, ...classFiles]);

  // En Windows aapt2 -A puede guardar barras invertidas que AssetManager no reconoce.
  run(tools.jar, ['uf', unalignedApk, '-C', dexDir, 'classes.dex', '-C', buildDir, 'assets']);
  const entries = new Set(execFileSync(tools.aapt, ['list', unalignedApk], {encoding: 'utf8'}).split(/\r?\n/));
  for (const file of walkFiles(assetsWww)) {
    const entry = relative(buildDir, file).replaceAll('\\', '/');
    if (!entries.has(entry)) throw Error('Falta el recurso en el APK: ' + entry);
  }
  run(tools.zipalign, ['-f', '-p', '4', unalignedApk, alignedApk]);

  if (!existsSync(profile.keystorePath)) {
    run(tools.keytool, [
      '-genkeypair', '-v',
      '-keystore', profile.keystorePath,
      '-alias', profile.keystoreAlias,
      '-keyalg', 'RSA',
      '-keysize', '2048',
      '-validity', String(profile.validityDays),
      '-storepass', profile.keystorePass,
      '-keypass', profile.keystorePass,
      '-dname', profile.dname
    ]);
  }

  run(tools.java, [
    '-jar', tools.apksignerJar, 'sign',
    '--ks', profile.keystorePath,
    '--ks-key-alias', profile.keystoreAlias,
    '--ks-pass', 'pass:' + profile.keystorePass,
    '--key-pass', 'pass:' + profile.keystorePass,
    '--out', finalApk,
    alignedApk
  ]);
  run(tools.java, ['-jar', tools.apksignerJar, 'verify', '--verbose', finalApk]);

  const sizeMb = (statSync(finalApk).size / (1024 * 1024)).toFixed(2);
  console.log(`\nAPK ${profile.label} compilada y firmada:`);
  console.log('  Ruta:        ', finalApk);
  console.log('  Paquete:     ', profile.packageName);
  console.log('  Tamaño:      ', sizeMb, 'MB');
  console.log('  Compilación: ', new Date(buildTimeMs).toISOString());
  if (isDemo) {
    console.log('  Tope 72h:    ', new Date(buildTimeMs + 72 * 3600_000).toISOString());
    console.log('  Caducidad:    48h desde instalación (máximo 72h desde compilación)');
  } else {
    console.log('  Caducidad:    Ninguna (versión completa sin restricciones)');
  }
}

function main() {
  const mode = (process.argv[2] || 'all').toLowerCase();
  if (!['all', 'demo', 'full'].includes(mode)) {
    throw Error(`Modo inválido "${mode}". Usa: demo | full | all`);
  }
  const sdk = findSdk();
  const platformDir = pickVersionDir(join(sdk, 'platforms'), n => /^android-\d+$/.test(n), ['android-35', 'android-36', 'android-34']);
  const buildToolsDir = pickVersionDir(join(sdk, 'build-tools'), n => /^\d+\.\d+\.\d+$/.test(n));
  const tools = {
    androidJar: join(platformDir, 'android.jar'),
    aapt: join(buildToolsDir, exe('aapt')),
    aapt2: join(buildToolsDir, exe('aapt2')),
    zipalign: join(buildToolsDir, exe('zipalign')),
    d8Jar: join(buildToolsDir, 'lib', 'd8.jar'),
    apksignerJar: join(buildToolsDir, 'lib', 'apksigner.jar'),
    java: findJdkTool('java'),
    javac: findJdkTool('javac'),
    jar: findJdkTool('jar'),
    keytool: findJdkTool('keytool')
  };

  console.log('SDK:', sdk);
  console.log('Platform:', platformDir);
  console.log('Build-Tools:', buildToolsDir);

  const buildTimeMs = Date.now();
  const targets = mode === 'all' ? [PROFILES.demo, PROFILES.full] : [PROFILES[mode]];
  for (const profile of targets) {
    buildVariant(profile, tools, buildTimeMs);
  }
}

main();
