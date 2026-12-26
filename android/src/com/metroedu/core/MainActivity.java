package com.metroedu.core;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String VIRTUAL_HOST = AppBuildConfig.VIRTUAL_HOST;
    private static final String VIRTUAL_ORIGIN = "https://" + VIRTUAL_HOST;
    private static final String START_URL = VIRTUAL_ORIGIN + "/planos.html?vista=3d";
    private static final long CHECK_INTERVAL_MS = 15_000L;
    private static final int FILE_CHOOSER_REQ = 4102;

    private DemoGuard guard;
    private WebView webView;
    private boolean locked;
    private ValueCallback<Uri[]> filePathCallback;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable checkTask = new Runnable() {
        @Override
        public void run() {
            if (!AppBuildConfig.IS_DEMO || guard == null) return;
            guard.update();
            if (guard.isExpired()) {
                lockApp();
                return;
            }
            handler.postDelayed(this, CHECK_INTERVAL_MS);
        }
    };

    private final class DemoBridge {
        @JavascriptInterface
        public boolean isDemo() {
            return true;
        }

        @JavascriptInterface
        public long getRemainingMs() {
            guard.update();
            return guard.getRemainingMs();
        }

        @JavascriptInterface
        public long getExpiresAt() {
            return guard.getExpiresAtMs();
        }

        @JavascriptInterface
        public long getBuildTime() {
            return guard.getBuildTimeMs();
        }

        @JavascriptInterface
        public long getInstallTime() {
            return guard.getInstallTimeMs();
        }

        @JavascriptInterface
        public boolean isExpired() {
            guard.update();
            return guard.isExpired();
        }
    }

    private final class AppBridge {
        @JavascriptInterface
        public boolean isApk() {
            return true;
        }

        @JavascriptInterface
        public boolean isDemo() {
            return false;
        }

        @JavascriptInterface
        public long getBuildTime() {
            return AppBuildConfig.BUILD_TIME_MS;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView.setWebContentsDebuggingEnabled(false);
        if (AppBuildConfig.IS_DEMO) {
            guard = new DemoGuard(this);
            if (guard.isExpired()) {
                lockApp();
                return;
            }
        }
        setupWebView();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (!AppBuildConfig.IS_DEMO || locked || guard == null) return;
        guard.update();
        if (guard.isExpired()) {
            lockApp();
            return;
        }
        handler.removeCallbacks(checkTask);
        handler.postDelayed(checkTask, CHECK_INTERVAL_MS);
    }

    @Override
    protected void onPause() {
        handler.removeCallbacks(checkTask);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacks(checkTask);
        if (filePathCallback != null) {
            filePathCallback.onReceiveValue(null);
            filePathCallback = null;
        }
        destroyWebView();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQ && filePathCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (!locked && webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    private void destroyWebView() {
        if (webView != null) {
            webView.stopLoading();
            if (AppBuildConfig.IS_DEMO) {
                webView.removeJavascriptInterface("MetroEduDemo");
            } else {
                webView.removeJavascriptInterface("MetroEduApp");
            }
            ViewGroup parent = (ViewGroup) webView.getParent();
            if (parent != null) parent.removeView(webView);
            webView.destroy();
            webView = null;
        }
    }

    private void lockApp() {
        if (locked) return;
        locked = true;
        handler.removeCallbacks(checkTask);
        destroyWebView();

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#12202b"));
        int pad = (int) (28 * getResources().getDisplayMetrics().density);
        root.setPadding(pad, pad, pad, pad);

        TextView title = new TextView(this);
        title.setText("MetroEdu · Versión DEMO caducada");
        title.setTextColor(Color.parseColor("#ecf4fa"));
        title.setTextSize(20);
        title.setTypeface(null, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);

        TextView body = new TextView(this);
        body.setText(guard != null && guard.isTampered()
                ? "Se ha detectado una alteración en la fecha u hora del dispositivo. Esta versión DEMO ha quedado bloqueada."
                : "El periodo de evaluación de esta versión DEMO ha finalizado. Solicita una nueva compilación para continuar.");
        body.setTextColor(Color.parseColor("#b9cad8"));
        body.setTextSize(15);
        body.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams bodyLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        bodyLp.topMargin = (int) (14 * getResources().getDisplayMetrics().density);

        root.addView(title);
        root.addView(body, bodyLp);
        showContent(root);
    }

    private void showContent(View content) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            setContentView(content);
            return;
        }
        // Ajustar el contenedor para que también los controles web fijos queden visibles.
        FrameLayout frame = new FrameLayout(this);
        frame.addView(content, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        frame.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(frame);
        frame.requestApplyInsets();
    }

    private void openBundledPdf(String rawPath) {
        String path = Uri.decode(rawPath);
        if (path.startsWith("/")) path = path.substring(1);
        if (path.isEmpty() || path.contains("..") || path.contains("\\")) return;
        Uri contentUri = new Uri.Builder()
                .scheme("content")
                .authority(AppBuildConfig.FILE_PROVIDER_AUTHORITY)
                .appendEncodedPath(Uri.encode(path, "/"))
                .build();
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(contentUri, "application/pdf");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No hay ningún visor de PDF instalado en el dispositivo", Toast.LENGTH_LONG).show();
        }
    }

    private void setupWebView() {
        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#12202b"));
        if (AppBuildConfig.IS_DEMO) {
            webView.setLongClickable(false);
            webView.setHapticFeedbackEnabled(false);
            webView.setOnLongClickListener(v -> true);
        } else {
            webView.setLongClickable(true);
        }

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(!AppBuildConfig.IS_DEMO);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        if (AppBuildConfig.IS_DEMO) {
            webView.addJavascriptInterface(new DemoBridge(), "MetroEduDemo");
        } else {
            webView.addJavascriptInterface(new AppBridge(), "MetroEduApp");
            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                    if (filePathCallback != null) {
                        filePathCallback.onReceiveValue(null);
                    }
                    filePathCallback = callback;
                    try {
                        startActivityForResult(params.createIntent(), FILE_CHOOSER_REQ);
                        return true;
                    } catch (ActivityNotFoundException e) {
                        filePathCallback = null;
                        return false;
                    }
                }
            });
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equals(uri.getScheme()) || !VIRTUAL_HOST.equals(uri.getHost())) {
                    return true;
                }
                if (!AppBuildConfig.IS_DEMO && !AppBuildConfig.FILE_PROVIDER_AUTHORITY.isEmpty()) {
                    String path = uri.getPath();
                    if (path != null && path.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
                        openBundledPdf(path);
                        return true;
                    }
                }
                return false;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equals(uri.getScheme()) || !VIRTUAL_HOST.equals(uri.getHost())) {
                    return notFound();
                }
                String rawPath = uri.getPath();
                if (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) {
                    rawPath = "/planos.html";
                }
                if (rawPath.endsWith("/")) {
                    rawPath = rawPath + "index.html";
                }
                String path = Uri.decode(rawPath);
                if (path.startsWith("/")) path = path.substring(1);
                if (path.isEmpty() || path.contains("..") || path.contains("\\") || path.startsWith("/")) {
                    return notFound();
                }
                try {
                    InputStream stream = getAssets().open("www/" + path);
                    String mime = mimeTypeFor(path);
                    Map<String, String> headers = new HashMap<>();
                    headers.put("Access-Control-Allow-Origin", VIRTUAL_ORIGIN);
                    headers.put("Cache-Control", "no-store");
                    return new WebResourceResponse(mime, isTextMime(mime) ? "utf-8" : null, 200, "OK", headers, stream);
                } catch (IOException e) {
                    return notFound();
                }
            }
        });

        showContent(webView);
        webView.loadUrl(START_URL);
    }

    private static WebResourceResponse notFound() {
        byte[] body = "Not found".getBytes(StandardCharsets.UTF_8);
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                new ByteArrayInputStream(body));
    }

    private static boolean isTextMime(String mime) {
        return mime.startsWith("text/") || mime.equals("application/javascript") || mime.equals("application/json");
    }

    private static String mimeTypeFor(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
        if (lower.endsWith(".mjs") || lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".pdf")) return "application/pdf";
        return "application/octet-stream";
    }
}
