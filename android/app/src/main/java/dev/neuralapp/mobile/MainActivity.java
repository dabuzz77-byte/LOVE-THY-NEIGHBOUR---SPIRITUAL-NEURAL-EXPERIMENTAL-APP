package dev.neuralapp.mobile;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import java.io.IOException;

public final class MainActivity extends Activity {
    private static final String SITE_HOST = "buzdyganofgod.freehosting.dev";
    private static final String START_URL = "https://" + SITE_HOST + "/curriculum.html?client=android-0.3.0";
    private static final String DESKTOP_URL = "http://127.0.0.1:8797/#home";
    private static final String ASSETS_HOST = "appassets.androidplatform.net";
    private static final String SIGNAL_URL = "https://" + ASSETS_HOST + "/engines.html";
    private static final String FAILED_URL = "failedUrl";
    private WebView lessons;
    private ProgressBar loading;
    private LinearLayout errorPanel;
    private TextView errorMessage;
    private String failedUrl;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(23, 41, 54));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });

        LinearLayout navigation = new LinearLayout(this);
        addDestination(navigation, R.string.curriculum, START_URL);
        addDestination(navigation, R.string.signal_engine, SIGNAL_URL);
        addDestination(navigation, R.string.desktop_engines, DESKTOP_URL);
        root.addView(navigation);
        loading = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        loading.setIndeterminate(true);
        root.addView(loading, new LinearLayout.LayoutParams(-1, dp(4)));

        errorPanel = new LinearLayout(this);
        errorPanel.setOrientation(LinearLayout.VERTICAL);
        errorPanel.setGravity(Gravity.CENTER);
        errorPanel.setPadding(dp(24), dp(24), dp(24), dp(24));
        errorMessage = new TextView(this);
        errorPanel.addView(errorMessage);
        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setOnClickListener(view -> openLesson(failedUrl == null ? START_URL : failedUrl));
        errorPanel.addView(retry);
        errorPanel.setVisibility(View.GONE);
        root.addView(errorPanel);

        lessons = new WebView(this);
        configureWebView();
        root.addView(lessons, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);

        if (state != null && state.getString(FAILED_URL) != null) {
            showFailure(state.getString(FAILED_URL));
        } else if (state == null || lessons.restoreState(state) == null) {
            openLesson(START_URL);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebSettings settings = lessons.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        lessons.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri target = request.getUrl();
                if (isDesktopUrl(target)) {
                    return !isDesktopUrl(Uri.parse(view.getUrl() == null ? "" : view.getUrl()));
                }
                if (isLessonUrl(target) || isSignalOrigin(target)) {
                    return false;
                }
                if (request.isForMainFrame() && "https".equalsIgnoreCase(target.getScheme())) {
                    openInBrowser(target);
                }
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri target = request.getUrl();
                if (!isSignalOrigin(target)) {
                    return null;
                }
                String path = target.getPath();
                if (path == null) {
                    return new WebResourceResponse("text/plain", "UTF-8", null);
                }
                String type;
                switch (path) {
                    case "/engines.html": type = "text/html"; break;
                    case "/engines.css": type = "text/css"; break;
                    case "/engines.js":
                    case "/public-signal-core.js": type = "application/javascript"; break;
                    case "/public-engine-sections.json": type = "application/json"; break;
                    default: return new WebResourceResponse("text/plain", "UTF-8", null);
                }
                try {
                    return new WebResourceResponse(type, "UTF-8", getAssets().open(path.substring(1)));
                } catch (IOException error) {
                    return new WebResourceResponse("text/plain", "UTF-8", null);
                }
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                failedUrl = null;
                loading.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                loading.setVisibility(View.INVISIBLE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    showFailure(request.getUrl().toString());
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) {
                    showFailure(request.getUrl().toString());
                }
            }
        });
    }

    private void addDestination(LinearLayout navigation, int label, String url) {
        Button button = new Button(this);
        button.setText(label);
        button.setTextSize(12);
        button.setOnClickListener(view -> openLesson(url));
        navigation.addView(button, new LinearLayout.LayoutParams(0, -2, 1));
    }

    private static boolean isDesktopUrl(Uri uri) {
        return "http".equalsIgnoreCase(uri.getScheme())
                && "127.0.0.1".equals(uri.getHost()) && uri.getPort() == 8797;
    }

    private static boolean isSignalOrigin(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme())
                && ASSETS_HOST.equalsIgnoreCase(uri.getHost()) && uri.getPort() == -1;
    }

    private static boolean isLessonUrl(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme())
                && SITE_HOST.equalsIgnoreCase(uri.getHost())
                && (uri.getPort() == -1 || uri.getPort() == 443);
    }

    private void openInBrowser(Uri target) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, target));
        } catch (ActivityNotFoundException error) {
            Toast.makeText(this, R.string.browser_unavailable, Toast.LENGTH_SHORT).show();
        }
    }

    private void openLesson(String url) {
        failedUrl = null;
        errorPanel.setVisibility(View.GONE);
        lessons.setVisibility(View.VISIBLE);
        Uri target = Uri.parse(url);
        String destination = isLessonUrl(target) || isDesktopUrl(target) || isSignalOrigin(target)
                ? url : START_URL;
        if (destination.equals(lessons.getUrl())) {
            lessons.reload();
        } else {
            lessons.loadUrl(destination);
        }
    }

    private void showFailure(String url) {
        failedUrl = url;
        errorMessage.setText(isDesktopUrl(Uri.parse(url))
                ? R.string.desktop_unavailable : R.string.page_unavailable);
        lessons.setVisibility(View.GONE);
        errorPanel.setVisibility(View.VISIBLE);
        loading.setVisibility(View.INVISIBLE);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        lessons.saveState(state);
        state.putString(FAILED_URL, failedUrl);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (lessons.canGoBack()) {
            failedUrl = null;
            errorPanel.setVisibility(View.GONE);
            lessons.setVisibility(View.VISIBLE);
            lessons.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        ((LinearLayout) lessons.getParent()).removeView(lessons);
        lessons.destroy();
        super.onDestroy();
    }
}
